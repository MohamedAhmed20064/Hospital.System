import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database with rich dataset...\n');

  // ── Clean existing data ──
  await prisma.auditLog.deleteMany();
  await prisma.medicalReport.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.doctorShift.deleteMany();
  await prisma.doctor.deleteMany();
  await prisma.patient.deleteMany();
  await prisma.user.deleteMany();
  console.log('  🗑️  Cleared existing data');

  // ══════════════════════════════════════════════
  //  USERS
  // ══════════════════════════════════════════════
  const adminHash = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.create({
    data: { email: 'admin@smarthms.com', passwordHash: adminHash, role: 'ADMIN' },
  });

  const doc1Hash = await bcrypt.hash('doctor123', 10);
  await prisma.user.create({
    data: { email: 'dr.smith@smarthms.com', passwordHash: doc1Hash, role: 'DOCTOR' },
  });

  const doc2Hash = await bcrypt.hash('doctor123', 10);
  await prisma.user.create({
    data: { email: 'dr.jones@smarthms.com', passwordHash: doc2Hash, role: 'DOCTOR' },
  });

  const recepHash = await bcrypt.hash('recep123', 10);
  await prisma.user.create({
    data: { email: 'reception@smarthms.com', passwordHash: recepHash, role: 'RECEPTIONIST' },
  });
  console.log('  ✅ 4 Users created (admin, 2 doctors, receptionist)');

  // ══════════════════════════════════════════════
  //  DOCTORS (8 doctors across specialties)
  // ══════════════════════════════════════════════
  const weekdayShifts = (start: string, end: string) => ({
    create: [
      { dayOfWeek: 0, startTime: start, endTime: end },
      { dayOfWeek: 1, startTime: start, endTime: end },
      { dayOfWeek: 2, startTime: start, endTime: end },
      { dayOfWeek: 3, startTime: start, endTime: end },
      { dayOfWeek: 4, startTime: start, endTime: end },
    ],
  });

  const doctorData = [
    { name: 'Dr. Sarah Smith', specialty: 'Cardiology', phone: '+966-55-123-0001', shifts: weekdayShifts('08:00', '16:00') },
    { name: 'Dr. Michael Jones', specialty: 'General Medicine', phone: '+966-55-123-0002', shifts: weekdayShifts('09:00', '17:00') },
    { name: 'Dr. Layla Al-Faisal', specialty: 'Dermatology', phone: '+966-55-123-0003', shifts: weekdayShifts('08:00', '14:00') },
    { name: 'Dr. Ahmed Mansour', specialty: 'Orthopedics', phone: '+966-55-123-0004', shifts: weekdayShifts('07:00', '15:00') },
    { name: 'Dr. Nora Khalid', specialty: 'Pediatrics', phone: '+966-55-123-0005', shifts: weekdayShifts('08:00', '16:00') },
    { name: 'Dr. Omar Hassan', specialty: 'Neurology', phone: '+966-55-123-0006', shifts: weekdayShifts('09:00', '17:00') },
    { name: 'Dr. Fatima Al-Rashidi', specialty: 'Obstetrics & Gynecology', phone: '+966-55-123-0007', shifts: weekdayShifts('08:00', '15:00') },
    { name: 'Dr. Youssef Ibrahim', specialty: 'ENT', phone: '+966-55-123-0008', shifts: weekdayShifts('10:00', '18:00') },
  ];

  const doctors = [];
  for (const d of doctorData) {
    const doc = await prisma.doctor.create({ data: { name: d.name, specialty: d.specialty, phone: d.phone, active: true, shifts: d.shifts } });
    doctors.push(doc);
  }
  console.log(`  ✅ ${doctors.length} Doctors created with shifts`);

  // ══════════════════════════════════════════════
  //  PATIENTS (20 patients)
  // ══════════════════════════════════════════════
  const patientData = [
    { nationalId: 'NID-10001', name: 'Ahmad Al-Rashid', gender: 'Male', dob: '1985-03-15', phone: '+966-50-111-0001', address: '123 King Fahd Rd, Riyadh', emergencyContact: '+966-50-999-0001' },
    { nationalId: 'NID-10002', name: 'Fatima Hassan', gender: 'Female', dob: '1990-07-22', phone: '+966-50-111-0002', address: '456 Olaya St, Riyadh', emergencyContact: '+966-50-999-0002' },
    { nationalId: 'NID-10003', name: 'John Williams', gender: 'Male', dob: '1978-11-08', phone: '+966-50-111-0003', address: '789 Tahlia St, Jeddah', emergencyContact: '+966-50-999-0003' },
    { nationalId: 'NID-10004', name: 'Maria Garcia', gender: 'Female', dob: '1995-01-30', phone: '+966-50-111-0004', address: '321 Makkah Rd, Jeddah', emergencyContact: '+966-50-999-0004' },
    { nationalId: 'NID-10005', name: 'Omar Khalil', gender: 'Male', dob: '1988-09-12', phone: '+966-50-111-0005', address: '654 Prince Sultan Rd, Riyadh', emergencyContact: '+966-50-999-0005' },
    { nationalId: 'NID-10006', name: 'Sara Al-Otaibi', gender: 'Female', dob: '1992-04-18', phone: '+966-50-111-0006', address: '111 Khalid Rd, Dammam', emergencyContact: '+966-50-999-0006' },
    { nationalId: 'NID-10007', name: 'Mohammed Al-Ghamdi', gender: 'Male', dob: '1982-12-05', phone: '+966-50-111-0007', address: '222 Corniche Rd, Jeddah', emergencyContact: '+966-50-999-0007' },
    { nationalId: 'NID-10008', name: 'Noura Al-Shamsi', gender: 'Female', dob: '1998-06-14', phone: '+966-50-111-0008', address: '333 King Abdullah Rd, Riyadh', emergencyContact: '+966-50-999-0008' },
    { nationalId: 'NID-10009', name: 'Khaled Barakat', gender: 'Male', dob: '1975-08-21', phone: '+966-50-111-0009', address: '444 Al-Madinah Rd, Madinah', emergencyContact: '+966-50-999-0009' },
    { nationalId: 'NID-10010', name: 'Mona Al-Harbi', gender: 'Female', dob: '1987-02-03', phone: '+966-50-111-0010', address: '555 Imam Rd, Riyadh', emergencyContact: '+966-50-999-0010' },
    { nationalId: 'NID-10011', name: 'Yasser El-Sayed', gender: 'Male', dob: '1993-10-27', phone: '+966-50-111-0011', address: '666 Exit 5 Rd, Riyadh', emergencyContact: '+966-50-999-0011' },
    { nationalId: 'NID-10012', name: 'Huda Al-Qahtani', gender: 'Female', dob: '1980-01-09', phone: '+966-50-111-0012', address: '777 Dhahran Blvd, Dammam', emergencyContact: '+966-50-999-0012' },
    { nationalId: 'NID-10013', name: 'Ali Mahmoud', gender: 'Male', dob: '1970-05-16', phone: '+966-50-111-0013', address: '888 Al Khobar Rd, Al Khobar', emergencyContact: '+966-50-999-0013' },
    { nationalId: 'NID-10014', name: 'Reem Al-Dosari', gender: 'Female', dob: '2000-03-11', phone: '+966-50-111-0014', address: '999 Hayat Mall Rd, Riyadh', emergencyContact: '+966-50-999-0014' },
    { nationalId: 'NID-10015', name: 'Hassan Naji', gender: 'Male', dob: '1968-07-29', phone: '+966-50-111-0015', address: '100 University Rd, Jeddah', emergencyContact: '+966-50-999-0015' },
    { nationalId: 'NID-10016', name: 'Lina Tawfiq', gender: 'Female', dob: '1996-11-20', phone: '+966-50-111-0016', address: '200 Al Rawdah, Jeddah', emergencyContact: '+966-50-999-0016' },
    { nationalId: 'NID-10017', name: 'Faisal Al-Mutairi', gender: 'Male', dob: '1984-09-02', phone: '+966-50-111-0017', address: '300 Northern Ring Rd, Riyadh', emergencyContact: '+966-50-999-0017' },
    { nationalId: 'NID-10018', name: 'Amal Al-Subaie', gender: 'Female', dob: '1991-08-15', phone: '+966-50-111-0018', address: '400 Eastern Ring Rd, Riyadh', emergencyContact: '+966-50-999-0018' },
    { nationalId: 'NID-10019', name: 'Tariq Zaid', gender: 'Male', dob: '1977-04-06', phone: '+966-50-111-0019', address: '500 Al Batha St, Riyadh', emergencyContact: '+966-50-999-0019' },
    { nationalId: 'NID-10020', name: 'Dina Al-Enezi', gender: 'Female', dob: '2002-12-25', phone: '+966-50-111-0020', address: '600 Sitteen Rd, Riyadh', emergencyContact: '+966-50-999-0020' },
  ];

  const patients = [];
  for (const p of patientData) {
    const patient = await prisma.patient.create({
      data: {
        nationalId: p.nationalId,
        name: p.name,
        gender: p.gender,
        dob: new Date(p.dob),
        phone: p.phone,
        address: p.address,
        emergencyContact: p.emergencyContact,
      },
    });
    patients.push(patient);
  }
  console.log(`  ✅ ${patients.length} Patients created`);

  // ══════════════════════════════════════════════
  //  APPOINTMENTS (40 across past, today, future)
  // ══════════════════════════════════════════════
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const day = (offset: number) => new Date(today.getTime() + offset * 24 * 60 * 60 * 1000);
  const hour = (d: Date, h: number, m = 0) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m);

  const appointmentData: Array<{
    patientIdx: number; doctorIdx: number; date: Date;
    startH: number; endH: number; endM?: number;
    status: string; reason: string; noshowScore: number;
  }> = [
      // ── Past: 7 days ago ──
      { patientIdx: 0, doctorIdx: 0, date: day(-7), startH: 9, endH: 9, endM: 30, status: 'COMPLETED', reason: 'Routine cardiac checkup', noshowScore: 0.08 },
      { patientIdx: 1, doctorIdx: 0, date: day(-7), startH: 10, endH: 10, endM: 30, status: 'COMPLETED', reason: 'Follow-up ECG review', noshowScore: 0.12 },
      { patientIdx: 2, doctorIdx: 1, date: day(-7), startH: 11, endH: 11, endM: 30, status: 'NO_SHOW', reason: 'General wellness exam', noshowScore: 0.65 },
      { patientIdx: 3, doctorIdx: 1, date: day(-7), startH: 14, endH: 14, endM: 30, status: 'COMPLETED', reason: 'Blood pressure monitoring', noshowScore: 0.05 },
      // ── Past: 5 days ago ──
      { patientIdx: 4, doctorIdx: 2, date: day(-5), startH: 8, endH: 8, endM: 30, status: 'COMPLETED', reason: 'Skin rash consultation', noshowScore: 0.10 },
      { patientIdx: 5, doctorIdx: 2, date: day(-5), startH: 9, endH: 9, endM: 30, status: 'COMPLETED', reason: 'Acne treatment follow-up', noshowScore: 0.15 },
      { patientIdx: 6, doctorIdx: 3, date: day(-5), startH: 10, endH: 10, endM: 30, status: 'CANCELLED', reason: 'Knee pain evaluation', noshowScore: 0.42 },
      { patientIdx: 7, doctorIdx: 3, date: day(-5), startH: 12, endH: 12, endM: 30, status: 'COMPLETED', reason: 'Post-surgery check', noshowScore: 0.03 },
      // ── Past: 3 days ago ──
      { patientIdx: 8, doctorIdx: 4, date: day(-3), startH: 8, endH: 8, endM: 30, status: 'COMPLETED', reason: 'Child vaccination', noshowScore: 0.07 },
      { patientIdx: 9, doctorIdx: 4, date: day(-3), startH: 9, endH: 9, endM: 30, status: 'NO_SHOW', reason: 'Pediatric fever', noshowScore: 0.72 },
      { patientIdx: 10, doctorIdx: 5, date: day(-3), startH: 11, endH: 11, endM: 30, status: 'COMPLETED', reason: 'Migraine assessment', noshowScore: 0.18 },
      { patientIdx: 11, doctorIdx: 5, date: day(-3), startH: 14, endH: 14, endM: 30, status: 'COMPLETED', reason: 'Numbness in hands evaluation', noshowScore: 0.11 },
      // ── Past: 1 day ago ──
      { patientIdx: 12, doctorIdx: 6, date: day(-1), startH: 8, endH: 8, endM: 30, status: 'COMPLETED', reason: 'Prenatal checkup', noshowScore: 0.04 },
      { patientIdx: 13, doctorIdx: 6, date: day(-1), startH: 10, endH: 10, endM: 30, status: 'COMPLETED', reason: 'Routine gynecological exam', noshowScore: 0.09 },
      { patientIdx: 14, doctorIdx: 7, date: day(-1), startH: 11, endH: 11, endM: 30, status: 'NO_SHOW', reason: 'Hearing test', noshowScore: 0.58 },
      { patientIdx: 15, doctorIdx: 7, date: day(-1), startH: 14, endH: 14, endM: 30, status: 'COMPLETED', reason: 'Sinus congestion', noshowScore: 0.14 },
      // ── TODAY ──
      { patientIdx: 0, doctorIdx: 0, date: day(0), startH: 8, endH: 8, endM: 30, status: 'COMPLETED', reason: 'Morning cardiac review', noshowScore: 0.06 },
      { patientIdx: 5, doctorIdx: 0, date: day(0), startH: 9, endH: 9, endM: 30, status: 'SCHEDULED', reason: 'Echocardiogram results', noshowScore: 0.22 },
      { patientIdx: 16, doctorIdx: 1, date: day(0), startH: 10, endH: 10, endM: 30, status: 'SCHEDULED', reason: 'Annual physical exam', noshowScore: 0.30 },
      { patientIdx: 17, doctorIdx: 1, date: day(0), startH: 11, endH: 11, endM: 30, status: 'SCHEDULED', reason: 'Flu symptoms', noshowScore: 0.18 },
      { patientIdx: 8, doctorIdx: 4, date: day(0), startH: 12, endH: 12, endM: 30, status: 'SCHEDULED', reason: 'Follow-up vaccination', noshowScore: 0.10 },
      { patientIdx: 18, doctorIdx: 3, date: day(0), startH: 13, endH: 13, endM: 30, status: 'SCHEDULED', reason: 'Back pain consultation', noshowScore: 0.35 },
      { patientIdx: 19, doctorIdx: 2, date: day(0), startH: 14, endH: 14, endM: 30, status: 'SCHEDULED', reason: 'Eczema treatment', noshowScore: 0.20 },
      { patientIdx: 10, doctorIdx: 5, date: day(0), startH: 15, endH: 15, endM: 30, status: 'SCHEDULED', reason: 'Epilepsy medication review', noshowScore: 0.25 },
      // ── Future: +1 day ──
      { patientIdx: 1, doctorIdx: 0, date: day(1), startH: 9, endH: 9, endM: 30, status: 'SCHEDULED', reason: 'Stress test appointment', noshowScore: 0.15 },
      { patientIdx: 3, doctorIdx: 1, date: day(1), startH: 10, endH: 10, endM: 30, status: 'SCHEDULED', reason: 'Lab results review', noshowScore: 0.12 },
      { patientIdx: 6, doctorIdx: 3, date: day(1), startH: 11, endH: 11, endM: 30, status: 'SCHEDULED', reason: 'MRI results discussion', noshowScore: 0.28 },
      { patientIdx: 11, doctorIdx: 5, date: day(1), startH: 14, endH: 14, endM: 30, status: 'SCHEDULED', reason: 'Nerve conduction study', noshowScore: 0.20 },
      // ── Future: +3 days ──
      { patientIdx: 4, doctorIdx: 2, date: day(3), startH: 8, endH: 8, endM: 30, status: 'SCHEDULED', reason: 'Mole examination', noshowScore: 0.32 },
      { patientIdx: 7, doctorIdx: 4, date: day(3), startH: 9, endH: 9, endM: 30, status: 'SCHEDULED', reason: 'Growth assessment', noshowScore: 0.09 },
      { patientIdx: 12, doctorIdx: 6, date: day(3), startH: 10, endH: 10, endM: 30, status: 'SCHEDULED', reason: 'Ultrasound appointment', noshowScore: 0.06 },
      { patientIdx: 14, doctorIdx: 7, date: day(3), startH: 11, endH: 11, endM: 30, status: 'SCHEDULED', reason: 'Tonsillitis follow-up', noshowScore: 0.40 },
      // ── Future: +5 days ──
      { patientIdx: 9, doctorIdx: 0, date: day(5), startH: 8, endH: 8, endM: 30, status: 'SCHEDULED', reason: 'Heart murmur investigation', noshowScore: 0.55 },
      { patientIdx: 15, doctorIdx: 1, date: day(5), startH: 10, endH: 10, endM: 30, status: 'SCHEDULED', reason: 'Diabetes screening', noshowScore: 0.17 },
      { patientIdx: 16, doctorIdx: 3, date: day(5), startH: 12, endH: 12, endM: 30, status: 'SCHEDULED', reason: 'Shoulder injury follow-up', noshowScore: 0.23 },
      { patientIdx: 18, doctorIdx: 5, date: day(5), startH: 14, endH: 14, endM: 30, status: 'SCHEDULED', reason: 'Sleep study consultation', noshowScore: 0.38 },
      // ── Future: +7 days ──
      { patientIdx: 2, doctorIdx: 0, date: day(7), startH: 9, endH: 9, endM: 30, status: 'SCHEDULED', reason: 'Pacemaker check', noshowScore: 0.08 },
      { patientIdx: 13, doctorIdx: 4, date: day(7), startH: 10, endH: 10, endM: 30, status: 'SCHEDULED', reason: 'Allergy testing', noshowScore: 0.14 },
      { patientIdx: 17, doctorIdx: 6, date: day(7), startH: 11, endH: 11, endM: 30, status: 'SCHEDULED', reason: 'Annual gynecological exam', noshowScore: 0.11 },
      { patientIdx: 19, doctorIdx: 7, date: day(7), startH: 14, endH: 14, endM: 30, status: 'SCHEDULED', reason: 'Voice hoarseness evaluation', noshowScore: 0.19 },
    ];

  const appointments = [];
  for (const a of appointmentData) {
    const startAt = hour(a.date, a.startH);
    const endAt = hour(a.date, a.endH, a.endM ?? 30);
    const appt = await prisma.appointment.create({
      data: {
        patientId: patients[a.patientIdx].id,
        doctorId: doctors[a.doctorIdx].id,
        startAt,
        endAt,
        status: a.status,
        reason: a.reason,
        noshowScore: a.noshowScore,
      },
    });
    appointments.push(appt);
  }
  console.log(`  ✅ ${appointments.length} Appointments created`);

  // ══════════════════════════════════════════════
  //  MEDICAL REPORTS (10 reports)
  // ══════════════════════════════════════════════
  const reportData = [
    { patientIdx: 0, apptIdx: 0, type: 'NOTE', title: 'Cardiac Consultation Notes', content: 'Patient presents with mild hypertension. BP: 145/90. Recommended lifestyle changes including low-sodium diet, regular exercise 30min/day. Prescribed Amlodipine 5mg daily. Follow-up in 3 months.' },
    { patientIdx: 3, apptIdx: 3, type: 'LAB', title: 'Complete Blood Count (CBC)', content: 'WBC: 7.2 (4.5-11.0)\nRBC: 4.8 (4.5-5.5)\nHemoglobin: 14.2 (12.0-16.0)\nHematocrit: 42% (36-46%)\nPlatelets: 250 (150-400)\n\nAll values within normal range. No abnormalities detected.' },
    { patientIdx: 4, apptIdx: 4, type: 'NOTE', title: 'Dermatology Consultation', content: 'Patient presents with erythematous papular rash on bilateral forearms. Duration: 2 weeks. No fever, no systemic symptoms. Prescribed topical hydrocortisone 1% cream BID for 10 days. Avoid harsh soaps. Return if no improvement.' },
    { patientIdx: 7, apptIdx: 7, type: 'RADIOLOGY', title: 'Right Knee X-Ray Report', content: 'Findings:\n- No fracture or dislocation identified\n- Mild degenerative changes at medial compartment\n- Small suprapatellar effusion\n- Soft tissues unremarkable\n\nImpression: Mild osteoarthritic changes, right knee. Recommend MRI for further evaluation if symptoms persist.' },
    { patientIdx: 8, apptIdx: 8, type: 'NOTE', title: 'Pediatric Vaccination Record', content: 'Vaccines administered:\n- DTaP (5th dose)\n- IPV (4th dose)\n- MMR (2nd dose)\n\nNo adverse reactions observed during 15-minute observation period. Patient tolerated well. Next vaccination due at age 11-12 years.' },
    { patientIdx: 10, apptIdx: 10, type: 'NOTE', title: 'Neurology Assessment - Migraine', content: 'Chief complaint: Recurrent migraine headaches, 3-4 episodes/month.\nDuration: 6-12 hours per episode.\nAssociated symptoms: Photophobia, nausea.\nNeurological exam: Normal.\n\nPlan: Start Sumatriptan 50mg PRN for acute episodes. Maintain headache diary. Consider prophylaxis if frequency increases.' },
    { patientIdx: 11, apptIdx: 11, type: 'LAB', title: 'Nerve Conduction Study Results', content: 'Motor nerve conduction:\n- Median nerve: Normal latency, normal amplitude\n- Ulnar nerve: Normal latency, normal amplitude\n\nSensory nerve conduction:\n- Median nerve: Mildly prolonged distal latency\n- Ulnar nerve: Normal\n\nConclusion: Findings consistent with early carpal tunnel syndrome, right hand. Recommend wrist splinting and ergonomic modifications.' },
    { patientIdx: 12, apptIdx: 12, type: 'NOTE', title: 'Prenatal Checkup Notes', content: 'Gestational age: 28 weeks\nFetal heart rate: 145 bpm (normal)\nFundal height: Appropriate for gestational age\nBP: 120/78 (normal)\nWeight gain: On track\nUrinalysis: No proteinuria\n\nPlan: Continue prenatal vitamins. Next visit in 2 weeks. Glucose tolerance test scheduled.' },
    { patientIdx: 15, apptIdx: 15, type: 'RADIOLOGY', title: 'Sinus CT Scan Report', content: 'Findings:\n- Moderate mucosal thickening in bilateral maxillary sinuses\n- Mild mucosal thickening in anterior ethmoid air cells\n- No air-fluid levels\n- Nasal septum midline\n- Ostiomeatal complexes patent bilaterally\n\nImpression: Chronic sinusitis involving maxillary and anterior ethmoid sinuses. No evidence of acute sinusitis or complications.' },
    { patientIdx: 1, apptIdx: 1, type: 'LAB', title: 'Lipid Panel Results', content: 'Total Cholesterol: 210 mg/dL (Borderline High)\nLDL: 135 mg/dL (Borderline High)\nHDL: 52 mg/dL (Normal)\nTriglycerides: 148 mg/dL (Normal)\nVLDL: 30 mg/dL\n\nRecommendation: Lifestyle modifications - increase physical activity, reduce saturated fat intake. Retest in 3 months. Consider statin therapy if no improvement.' },
  ];

  for (const r of reportData) {
    await prisma.medicalReport.create({
      data: {
        patientId: patients[r.patientIdx].id,
        appointmentId: appointments[r.apptIdx].id,
        type: r.type,
        title: r.title,
        contentText: r.content,
      },
    });
  }
  console.log(`  ✅ ${reportData.length} Medical Reports created`);

  // ── Audit logs ──
  await prisma.auditLog.create({
    data: { actorUserId: admin.id, action: 'CREATE', entity: 'Doctor', entityId: doctors[0].id },
  });
  await prisma.auditLog.create({
    data: { actorUserId: admin.id, action: 'CREATE', entity: 'Patient', entityId: patients[0].id },
  });
  console.log('  ✅ Audit logs created');

  console.log('\n🎉 Seed completed successfully!');
  console.log('\n📊 Summary:');
  console.log(`   • ${4} Users`);
  console.log(`   • ${doctors.length} Doctors (8 specialties)`);
  console.log(`   • ${patients.length} Patients`);
  console.log(`   • ${appointments.length} Appointments (past + today + future)`);
  console.log(`   • ${reportData.length} Medical Reports`);
  console.log('\n🔑 Test accounts:');
  console.log('   Admin:        admin@smarthms.com / admin123');
  console.log('   Doctor 1:     dr.smith@smarthms.com / doctor123');
  console.log('   Doctor 2:     dr.jones@smarthms.com / doctor123');
  console.log('   Receptionist: reception@smarthms.com / recep123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
