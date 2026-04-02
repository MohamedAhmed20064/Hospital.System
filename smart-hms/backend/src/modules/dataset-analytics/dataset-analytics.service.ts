import fs from 'fs';
import path from 'path';
import { logger } from '../../utils/logger';

// ── Column mappings (CSV uses encoded numeric values) ──
const GENDER_MAP: Record<string, string> = { '0': 'Female', '1': 'Male' };
const BLOOD_TYPE_MAP: Record<string, string> = {
  '0': 'A+', '1': 'A-', '2': 'AB+', '3': 'AB-', '4': 'B+', '5': 'B-', '6': 'O+', '7': 'O-',
};
const CONDITION_MAP: Record<string, string> = {
  '0': 'Arthritis', '1': 'Asthma', '2': 'Cancer', '3': 'Diabetes', '4': 'Hypertension', '5': 'Obesity',
};
const ADMISSION_MAP: Record<string, string> = { '0': 'Elective', '1': 'Emergency', '2': 'Urgent' };
const MEDICATION_MAP: Record<string, string> = {
  '0': 'Aspirin', '1': 'Ibuprofen', '2': 'Lipitor', '3': 'Paracetamol', '4': 'Penicillin',
};
const TEST_RESULT_MAP: Record<string, string> = { '0': 'Abnormal', '1': 'Inconclusive', '2': 'Normal' };
const VISIT_STATUS_MAP: Record<string, string> = {
  'Completed': 'Completed', 'Cancelled': 'Cancelled', 'No-Show': 'No-Show', 'Scheduled': 'Scheduled',
};

interface DatasetRow {
  name: string;
  age: number;
  gender: string;
  bloodType: string;
  medicalCondition: string;
  dateOfAdmission: string;
  doctor: string;
  hospital: string;
  insuranceProvider: string;
  billingAmount: number;
  roomNumber: number;
  admissionType: string;
  dischargeDate: string;
  medication: string;
  testResults: string;
  lengthOfStay: number;
  visitStatus: string;
}

let cachedData: DatasetRow[] | null = null;

function loadCSV(): DatasetRow[] {
  if (cachedData) return cachedData;

  // Try multiple possible paths for the CSV
  const possiblePaths = [
    path.resolve(process.cwd(), 'healthcare_dataset_with_status.csv'),
    path.resolve(process.cwd(), '..', 'healthcare_dataset_with_status.csv'),
    path.resolve(__dirname, '..', '..', '..', '..', 'healthcare_dataset_with_status.csv'),
    path.resolve(__dirname, '..', '..', '..', 'healthcare_dataset_with_status.csv'),
  ];
  const csvPath = possiblePaths.find((p) => fs.existsSync(p)) || possiblePaths[0];
  logger.info(`Loading dataset from: ${csvPath}`);

  if (!fs.existsSync(csvPath)) {
    logger.error(`Dataset file not found: ${csvPath}`);
    return [];
  }

  const raw = fs.readFileSync(csvPath, 'utf-8');
  const lines = raw.split('\n').filter((l) => l.trim().length > 0);
  const header = lines[0];
  const rows = lines.slice(1);

  cachedData = rows.map((line) => {
    const cols = line.split(',');
    return {
      name: cols[0]?.trim() || '',
      age: parseInt(cols[1]) || 0,
      gender: GENDER_MAP[cols[2]?.trim()] || cols[2]?.trim() || 'Unknown',
      bloodType: BLOOD_TYPE_MAP[cols[3]?.trim()] || cols[3]?.trim() || 'Unknown',
      medicalCondition: CONDITION_MAP[cols[4]?.trim()] || cols[4]?.trim() || 'Unknown',
      dateOfAdmission: cols[5]?.trim() || '',
      doctor: cols[6]?.trim() || '',
      hospital: cols[7]?.trim() || '',
      insuranceProvider: cols[8]?.trim() || '',
      billingAmount: parseFloat(cols[9]) || 0,
      roomNumber: parseInt(cols[10]) || 0,
      admissionType: ADMISSION_MAP[cols[11]?.trim()] || cols[11]?.trim() || 'Unknown',
      dischargeDate: cols[12]?.trim() || '',
      medication: MEDICATION_MAP[cols[13]?.trim()] || cols[13]?.trim() || 'Unknown',
      testResults: TEST_RESULT_MAP[cols[14]?.trim()] || cols[14]?.trim() || 'Unknown',
      lengthOfStay: parseInt(cols[15]) || 0,
      visitStatus: cols[16]?.trim() || 'Unknown',
    };
  });

  logger.info(`Loaded ${cachedData.length} records from dataset`);
  return cachedData;
}

// ── Summary KPIs ──
export function getDatasetSummary() {
  const data = loadCSV();
  const total = data.length;
  const completed = data.filter((r) => r.visitStatus === 'Completed').length;
  const cancelled = data.filter((r) => r.visitStatus === 'Cancelled').length;
  const noShow = data.filter((r) => r.visitStatus === 'No-Show').length;
  const scheduled = data.filter((r) => r.visitStatus === 'Scheduled').length;

  const totalBilling = data.reduce((sum, r) => sum + r.billingAmount, 0);
  const avgBilling = total > 0 ? totalBilling / total : 0;
  const avgStay = total > 0 ? data.reduce((sum, r) => sum + r.lengthOfStay, 0) / total : 0;
  const avgAge = total > 0 ? data.reduce((sum, r) => sum + r.age, 0) / total : 0;

  const uniqueDoctors = new Set(data.map((r) => r.doctor)).size;
  const uniqueHospitals = new Set(data.map((r) => r.hospital)).size;

  return {
    totalRecords: total,
    completedVisits: completed,
    cancelledVisits: cancelled,
    noShowVisits: noShow,
    scheduledVisits: scheduled,
    completionRate: total > 0 ? +((completed / total) * 100).toFixed(1) : 0,
    cancellationRate: total > 0 ? +((cancelled / total) * 100).toFixed(1) : 0,
    noShowRate: total > 0 ? +((noShow / total) * 100).toFixed(1) : 0,
    totalBilling: +totalBilling.toFixed(2),
    avgBilling: +avgBilling.toFixed(2),
    avgLengthOfStay: +avgStay.toFixed(1),
    avgAge: +avgAge.toFixed(1),
    uniqueDoctors,
    uniqueHospitals,
  };
}

// ── Visit Status Distribution ──
export function getVisitStatusDistribution() {
  const data = loadCSV();
  const dist: Record<string, number> = {};
  data.forEach((r) => {
    dist[r.visitStatus] = (dist[r.visitStatus] || 0) + 1;
  });
  return Object.entries(dist).map(([status, count]) => ({ status, count }));
}

// ── Medical Conditions Distribution ──
export function getConditionDistribution() {
  const data = loadCSV();
  const dist: Record<string, number> = {};
  data.forEach((r) => {
    dist[r.medicalCondition] = (dist[r.medicalCondition] || 0) + 1;
  });
  return Object.entries(dist)
    .map(([condition, count]) => ({ condition, count }))
    .sort((a, b) => b.count - a.count);
}

// ── Admission Type Distribution ──
export function getAdmissionTypeDistribution() {
  const data = loadCSV();
  const dist: Record<string, number> = {};
  data.forEach((r) => {
    dist[r.admissionType] = (dist[r.admissionType] || 0) + 1;
  });
  return Object.entries(dist).map(([type, count]) => ({ type, count }));
}

// ── Gender Distribution ──
export function getGenderDistribution() {
  const data = loadCSV();
  const dist: Record<string, number> = {};
  data.forEach((r) => {
    dist[r.gender] = (dist[r.gender] || 0) + 1;
  });
  return Object.entries(dist).map(([gender, count]) => ({ gender, count }));
}

// ── Blood Type Distribution ──
export function getBloodTypeDistribution() {
  const data = loadCSV();
  const dist: Record<string, number> = {};
  data.forEach((r) => {
    dist[r.bloodType] = (dist[r.bloodType] || 0) + 1;
  });
  return Object.entries(dist)
    .map(([bloodType, count]) => ({ bloodType, count }))
    .sort((a, b) => b.count - a.count);
}

// ── Age Group Distribution ──
export function getAgeGroupDistribution() {
  const data = loadCSV();
  const groups: Record<string, number> = {
    '0-17': 0, '18-30': 0, '31-45': 0, '46-60': 0, '61-75': 0, '76+': 0,
  };
  data.forEach((r) => {
    if (r.age <= 17) groups['0-17']++;
    else if (r.age <= 30) groups['18-30']++;
    else if (r.age <= 45) groups['31-45']++;
    else if (r.age <= 60) groups['46-60']++;
    else if (r.age <= 75) groups['61-75']++;
    else groups['76+']++;
  });
  return Object.entries(groups).map(([ageGroup, count]) => ({ ageGroup, count }));
}

// ── Billing by Condition ──
export function getBillingByCondition() {
  const data = loadCSV();
  const agg: Record<string, { total: number; count: number }> = {};
  data.forEach((r) => {
    if (!agg[r.medicalCondition]) agg[r.medicalCondition] = { total: 0, count: 0 };
    agg[r.medicalCondition].total += r.billingAmount;
    agg[r.medicalCondition].count++;
  });
  return Object.entries(agg)
    .map(([condition, { total, count }]) => ({
      condition,
      totalBilling: +total.toFixed(2),
      avgBilling: +(total / count).toFixed(2),
      count,
    }))
    .sort((a, b) => b.totalBilling - a.totalBilling);
}

// ── Medication Distribution ──
export function getMedicationDistribution() {
  const data = loadCSV();
  const dist: Record<string, number> = {};
  data.forEach((r) => {
    dist[r.medication] = (dist[r.medication] || 0) + 1;
  });
  return Object.entries(dist)
    .map(([medication, count]) => ({ medication, count }))
    .sort((a, b) => b.count - a.count);
}

// ── Test Results Distribution ──
export function getTestResultsDistribution() {
  const data = loadCSV();
  const dist: Record<string, number> = {};
  data.forEach((r) => {
    dist[r.testResults] = (dist[r.testResults] || 0) + 1;
  });
  return Object.entries(dist).map(([result, count]) => ({ result, count }));
}

// ── Admissions over time (monthly) ──
export function getAdmissionsTrend() {
  const data = loadCSV();
  const byMonth: Record<string, { total: number; completed: number; cancelled: number; noShow: number }> = {};
  data.forEach((r) => {
    const month = r.dateOfAdmission?.slice(0, 7); // YYYY-MM
    if (!month) return;
    if (!byMonth[month]) byMonth[month] = { total: 0, completed: 0, cancelled: 0, noShow: 0 };
    byMonth[month].total++;
    if (r.visitStatus === 'Completed') byMonth[month].completed++;
    if (r.visitStatus === 'Cancelled') byMonth[month].cancelled++;
    if (r.visitStatus === 'No-Show') byMonth[month].noShow++;
  });
  return Object.entries(byMonth)
    .map(([month, counts]) => ({ month, ...counts }))
    .sort((a, b) => a.month.localeCompare(b.month));
}

// ── Length of Stay by Condition ──
export function getStayByCondition() {
  const data = loadCSV();
  const agg: Record<string, { total: number; count: number }> = {};
  data.forEach((r) => {
    if (!agg[r.medicalCondition]) agg[r.medicalCondition] = { total: 0, count: 0 };
    agg[r.medicalCondition].total += r.lengthOfStay;
    agg[r.medicalCondition].count++;
  });
  return Object.entries(agg)
    .map(([condition, { total, count }]) => ({
      condition,
      avgStay: +(total / count).toFixed(1),
      count,
    }))
    .sort((a, b) => b.avgStay - a.avgStay);
}

// ── Visit Status by Condition (for stacked chart) ──
export function getStatusByCondition() {
  const data = loadCSV();
  const agg: Record<string, Record<string, number>> = {};
  data.forEach((r) => {
    if (!agg[r.medicalCondition]) agg[r.medicalCondition] = {};
    agg[r.medicalCondition][r.visitStatus] = (agg[r.medicalCondition][r.visitStatus] || 0) + 1;
  });
  return Object.entries(agg).map(([condition, statuses]) => ({
    condition,
    Completed: statuses['Completed'] || 0,
    Cancelled: statuses['Cancelled'] || 0,
    'No-Show': statuses['No-Show'] || 0,
    Scheduled: statuses['Scheduled'] || 0,
  }));
}

// ── Full dataset (paginated) ──
export function getDatasetRecords(page = 1, limit = 50, search?: string, condition?: string, status?: string) {
  let data = loadCSV();

  if (search) {
    const q = search.toLowerCase();
    data = data.filter((r) => r.name.toLowerCase().includes(q) || r.doctor.includes(q));
  }
  if (condition) {
    data = data.filter((r) => r.medicalCondition === condition);
  }
  if (status) {
    data = data.filter((r) => r.visitStatus === status);
  }

  const total = data.length;
  const start = (page - 1) * limit;
  const records = data.slice(start, start + limit);

  return {
    records,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}
