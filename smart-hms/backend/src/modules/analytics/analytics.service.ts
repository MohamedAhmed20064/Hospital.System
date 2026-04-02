import axios from 'axios';
import prisma from '../../config/prisma';
import { env } from '../../config/env';
import { logger } from '../../utils/logger';

export async function getDashboardStats() {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);

  const [totalPatients, totalDoctors, appointmentsToday, noshowRiskCount] = await Promise.all([
    prisma.patient.count(),
    prisma.doctor.count({ where: { active: true } }),
    prisma.appointment.count({
      where: {
        startAt: { gte: todayStart, lt: todayEnd },
        status: { in: ['SCHEDULED', 'COMPLETED'] },
      },
    }),
    prisma.appointment.count({
      where: {
        startAt: { gte: todayStart, lt: todayEnd },
        status: 'SCHEDULED',
        noshowScore: { gte: 0.3 },
      },
    }),
  ]);

  return {
    totalPatients,
    totalDoctors,
    appointmentsToday,
    noshowRiskCount,
  };
}

export async function getAppointmentTrends(from: Date, to: Date) {
  const appointments = await prisma.appointment.findMany({
    where: {
      startAt: { gte: from, lte: to },
    },
    select: { startAt: true, status: true },
    orderBy: { startAt: 'asc' },
  });

  // Group by date
  const byDate: Record<string, { total: number; completed: number; cancelled: number; noshow: number }> = {};

  appointments.forEach((appt) => {
    const dateKey = appt.startAt.toISOString().split('T')[0];
    if (!byDate[dateKey]) {
      byDate[dateKey] = { total: 0, completed: 0, cancelled: 0, noshow: 0 };
    }
    byDate[dateKey].total++;
    if (appt.status === 'COMPLETED') byDate[dateKey].completed++;
    if (appt.status === 'CANCELLED') byDate[dateKey].cancelled++;
    if (appt.status === 'NO_SHOW') byDate[dateKey].noshow++;
  });

  return Object.entries(byDate).map(([date, counts]) => ({ date, ...counts }));
}

export async function getPeakPredictions(from: string, to: string) {
  // Gather historical hourly data
  const fromDate = new Date(from);
  const toDate = new Date(to);

  const appointments = await prisma.appointment.findMany({
    where: {
      startAt: { gte: fromDate, lte: toDate },
      status: { in: ['SCHEDULED', 'COMPLETED'] },
    },
    select: { startAt: true },
  });

  // Build hourly counts
  const hourlyCounts: Record<string, number> = {};
  appointments.forEach((appt) => {
    const hourKey = `${appt.startAt.toISOString().split('T')[0]}T${String(appt.startAt.getHours()).padStart(2, '0')}:00`;
    hourlyCounts[hourKey] = (hourlyCounts[hourKey] || 0) + 1;
  });

  const historicalData = Object.entries(hourlyCounts).map(([datetime, count]) => ({
    datetime,
    count,
  }));

  try {
    const aiResponse = await axios.post(
      `${env.AI_SERVICE_URL}/predict/peaks`,
      { historical_data: historicalData, from_date: from, to_date: to },
      { timeout: 10000 }
    );
    return aiResponse.data;
  } catch (err) {
    logger.warn('AI service unavailable for peak prediction, using fallback heuristic');

    // Fallback: simple hourly average from historical data
    const hourAvg: Record<number, { sum: number; count: number }> = {};
    appointments.forEach((appt) => {
      const h = appt.startAt.getHours();
      if (!hourAvg[h]) hourAvg[h] = { sum: 0, count: 0 };
      hourAvg[h].sum++;
      hourAvg[h].count++;
    });

    const peaks = Object.entries(hourAvg)
      .map(([hour, data]) => ({
        hour: parseInt(hour),
        expected_load: Math.round(data.sum / Math.max(data.count, 1)),
      }))
      .sort((a, b) => b.expected_load - a.expected_load);

    return {
      peaks,
      staffing_recommendation: {
        message: 'Based on historical averages (AI service unavailable)',
        peak_hours: peaks.slice(0, 3).map((p) => p.hour),
        recommended_extra_staff: peaks.length > 0 ? Math.ceil(peaks[0].expected_load / 3) : 1,
      },
    };
  }
}

export async function batchPredictNoshow() {
  // Fetch all scheduled appointments with patient data
  const appointments = await prisma.appointment.findMany({
    where: {
      status: 'SCHEDULED',
    },
    include: {
      patient: true,
    },
  });

  if (appointments.length === 0) {
    return { message: 'No scheduled appointments to predict', predictions: [] };
  }

  const results = [];
  let successCount = 0;
  let errorCount = 0;

  for (const appt of appointments) {
    try {
      // Calculate age from DOB
      const dob = new Date(appt.patient.dob);
      const now = new Date();
      let age = now.getFullYear() - dob.getFullYear();
      const monthDiff = now.getMonth() - dob.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < dob.getDate())) age--;

      // Build feature input
      const input = {
        age: Math.max(0, Math.min(120, age)),
        gender: appt.patient.gender === 'Male' ? 1 : 0,
        day_of_week: new Date(appt.startAt).getDay(),
        month: new Date(appt.startAt).getMonth() + 1,
        previous_appointments_count: 1,
        historical_attendance_rate: appt.noshowScore != null ? (1 - appt.noshowScore) : 0.8,
      };

      const response = await axios.post(
        `${env.AI_SERVICE_URL}/predict/noshow`,
        input,
        { timeout: 5000 }
      );

      // Update the appointment's noshowScore with the AI prediction
      const predictedProb = response.data.no_show_probability;
      await prisma.appointment.update({
        where: { id: appt.id },
        data: { noshowScore: predictedProb },
      });

      results.push({
        appointmentId: appt.id,
        patientName: appt.patient.name,
        probability: predictedProb,
        riskLevel: response.data.risk_level,
      });
      successCount++;
    } catch (err) {
      errorCount++;
      logger.warn(`Failed to predict for appointment ${appt.id}`);
    }
  }

  return {
    message: `Batch prediction complete: ${successCount} succeeded, ${errorCount} failed`,
    total: appointments.length,
    successCount,
    errorCount,
    predictions: results,
  };
}
