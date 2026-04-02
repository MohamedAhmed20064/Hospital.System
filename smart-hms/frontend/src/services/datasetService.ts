/**
 * Dataset service — loads, parses, and aggregates the healthcare CSV
 * @provoheal-redesign
 */

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface PatientRecord {
  name: string;
  age: number;
  gender: string;
  bloodType: string;
  medicalCondition: string;
  dateOfAdmission: string; // ISO date string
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

export interface KPIStats {
  totalRecords: number;
  completedVisits: number;
  cancelledVisits: number;
  cancellationRate: number;
  avgBilling: number;
  avgLengthOfStay: number;
}

export interface MonthlyTrend {
  date: string;       // YYYY-MM
  total: number;
  completed: number;
  cancelled: number;
  noshow: number;     // kept for chart compatibility
}

export interface ConditionStat {
  condition: string;
  count: number;
  change: number;     // percentage vs prior period
}

export interface KPITrend {
  direction: 'up' | 'down';
  value: number;
}

/* ------------------------------------------------------------------ */
/*  Decode Tables                                                      */
/* ------------------------------------------------------------------ */

const GENDER_MAP: Record<string, string> = { '0': 'Female', '1': 'Male' };

const BLOOD_TYPE_MAP: Record<string, string> = {
  '0': 'A+', '1': 'A-', '2': 'AB+', '3': 'AB-',
  '4': 'B+', '5': 'B-', '6': 'O+', '7': 'O-',
};

const CONDITION_MAP: Record<string, string> = {
  '0': 'Arthritis', '1': 'Asthma', '2': 'Cancer',
  '3': 'Diabetes', '4': 'Hypertension', '5': 'Obesity',
};

const ADMISSION_TYPE_MAP: Record<string, string> = {
  '0': 'Elective', '1': 'Emergency', '2': 'Urgent',
};

const INSURANCE_MAP: Record<string, string> = {
  '0': 'Aetna', '1': 'Blue Cross', '2': 'Cigna',
  '3': 'Medicare', '4': 'UnitedHealthcare',
};

const MEDICATION_MAP: Record<string, string> = {
  '0': 'Aspirin', '1': 'Ibuprofen', '2': 'Lipitor',
  '3': 'Paracetamol', '4': 'Penicillin',
};

const TEST_RESULTS_MAP: Record<string, string> = {
  '0': 'Abnormal', '1': 'Inconclusive', '2': 'Normal',
};

/* ------------------------------------------------------------------ */
/*  CSV Parsing                                                        */
/* ------------------------------------------------------------------ */

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseCSV(raw: string): PatientRecord[] {
  const lines = raw.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) return [];

  // Skip header row
  const records: PatientRecord[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = parseCSVLine(lines[i]);
    if (cols.length < 17) continue;

    records.push({
      name: cols[0],
      age: parseInt(cols[1], 10) || 0,
      gender: GENDER_MAP[cols[2]] ?? cols[2],
      bloodType: BLOOD_TYPE_MAP[cols[3]] ?? cols[3],
      medicalCondition: CONDITION_MAP[cols[4]] ?? cols[4],
      dateOfAdmission: cols[5],
      doctor: cols[6],
      hospital: cols[7],
      insuranceProvider: INSURANCE_MAP[cols[8]] ?? cols[8],
      billingAmount: parseFloat(cols[9]) || 0,
      roomNumber: parseInt(cols[10], 10) || 0,
      admissionType: ADMISSION_TYPE_MAP[cols[11]] ?? cols[11],
      dischargeDate: cols[12],
      medication: MEDICATION_MAP[cols[13]] ?? cols[13],
      testResults: TEST_RESULTS_MAP[cols[14]] ?? cols[14],
      lengthOfStay: parseInt(cols[15], 10) || 0,
      visitStatus: cols[16],
    });
  }
  return records;
}

/* ------------------------------------------------------------------ */
/*  Aggregation Functions                                              */
/* ------------------------------------------------------------------ */

export function computeKPI(records: PatientRecord[]): KPIStats {
  const total = records.length;
  const completed = records.filter((r) => r.visitStatus === 'Completed').length;
  const cancelled = total - completed;
  const avgBilling =
    total > 0 ? records.reduce((s, r) => s + r.billingAmount, 0) / total : 0;
  const avgLOS =
    total > 0 ? records.reduce((s, r) => s + r.lengthOfStay, 0) / total : 0;

  return {
    totalRecords: total,
    completedVisits: completed,
    cancelledVisits: cancelled,
    cancellationRate: total > 0 ? (cancelled / total) * 100 : 0,
    avgBilling,
    avgLengthOfStay: avgLOS,
  };
}

/**
 * Compare two KPI snapshots and return trend directions + values.
 */
export function computeKPITrends(
  current: KPIStats,
  previous: KPIStats,
): { patients: KPITrend; completed: KPITrend; cancelled: KPITrend } {
  const trend = (cur: number, prev: number): KPITrend => {
    const base = prev || 1;
    const pct = Math.round(Math.abs(cur - prev) / base * 100);
    return { direction: cur >= prev ? 'up' : 'down', value: pct };
  };

  return {
    patients: trend(current.totalRecords, previous.totalRecords),
    completed: trend(current.completedVisits, previous.completedVisits),
    cancelled: trend(current.cancelledVisits, previous.cancelledVisits),
  };
}

/**
 * Group records by month → suitable for VisitorsStatisticsChart.
 */
export function computeMonthlyTrends(records: PatientRecord[]): MonthlyTrend[] {
  const map = new Map<string, { total: number; completed: number; cancelled: number }>();

  for (const r of records) {
    const month = r.dateOfAdmission.slice(0, 7); // YYYY-MM
    const entry = map.get(month) || { total: 0, completed: 0, cancelled: 0 };
    entry.total++;
    if (r.visitStatus === 'Completed') entry.completed++;
    else entry.cancelled++;
    map.set(month, entry);
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, v]) => ({
      date: month,
      total: v.total,
      completed: v.completed,
      cancelled: v.cancelled,
      noshow: v.cancelled, // reuse for chart compat
    }));
}

/**
 * Count patients per medical condition.
 */
export function computeConditionDistribution(
  records: PatientRecord[],
  previousRecords?: PatientRecord[],
): ConditionStat[] {
  const countMap = new Map<string, number>();
  for (const r of records) {
    countMap.set(r.medicalCondition, (countMap.get(r.medicalCondition) || 0) + 1);
  }

  let prevMap: Map<string, number> | undefined;
  if (previousRecords) {
    prevMap = new Map<string, number>();
    for (const r of previousRecords) {
      prevMap.set(r.medicalCondition, (prevMap.get(r.medicalCondition) || 0) + 1);
    }
  }

  return Array.from(countMap.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([condition, count]) => {
      const prev = prevMap?.get(condition) ?? count;
      const base = prev || 1;
      const change = Math.round(((count - prev) / base) * 100);
      return { condition, count, change };
    });
}

/**
 * Get the most recent records sorted by admission date.
 */
export function getRecentRecords(records: PatientRecord[], limit = 10): PatientRecord[] {
  return [...records]
    .sort((a, b) => b.dateOfAdmission.localeCompare(a.dateOfAdmission))
    .slice(0, limit);
}

/* ------------------------------------------------------------------ */
/*  Filtering                                                          */
/* ------------------------------------------------------------------ */

export interface DatasetFilters {
  condition: string;   // 'All' or specific condition name
  status: string;      // 'All' or 'Completed' / 'Cancelled'
  dateRange: string;   // 'All Time', 'Last 7 days', etc.
}

export function applyFilters(
  records: PatientRecord[],
  filters: DatasetFilters,
): PatientRecord[] {
  let result = records;

  if (filters.condition && filters.condition !== 'All' && filters.condition !== 'All Conditions') {
    result = result.filter((r) => r.medicalCondition === filters.condition);
  }

  if (filters.status && filters.status !== 'All' && filters.status !== 'All Status') {
    result = result.filter((r) => r.visitStatus === filters.status);
  }

  if (filters.dateRange && filters.dateRange !== 'All Time') {
    const now = new Date('2024-05-07'); // latest date in dataset
    let cutoff: Date;
    switch (filters.dateRange) {
      case 'Last 7 days':
        cutoff = new Date(now); cutoff.setDate(cutoff.getDate() - 7); break;
      case 'Last 30 days':
        cutoff = new Date(now); cutoff.setDate(cutoff.getDate() - 30); break;
      case 'Last 90 days':
        cutoff = new Date(now); cutoff.setDate(cutoff.getDate() - 90); break;
      case 'Last Year':
        cutoff = new Date(now); cutoff.setFullYear(cutoff.getFullYear() - 1); break;
      default:
        cutoff = new Date(0);
    }
    const cutoffStr = cutoff.toISOString().slice(0, 10);
    result = result.filter((r) => r.dateOfAdmission >= cutoffStr);
  }

  return result;
}

/* ------------------------------------------------------------------ */
/*  Fetch + Cache                                                      */
/* ------------------------------------------------------------------ */

let cachedRecords: PatientRecord[] | null = null;

export async function fetchDataset(): Promise<PatientRecord[]> {
  if (cachedRecords) return cachedRecords;

  const res = await fetch('/healthcare_dataset.csv');
  if (!res.ok) throw new Error(`Failed to load dataset (${res.status})`);
  const text = await res.text();
  cachedRecords = parseCSV(text);
  return cachedRecords;
}

/** Get all unique medical conditions from the dataset */
export function getUniqueConditions(records: PatientRecord[]): string[] {
  return Array.from(new Set(records.map((r) => r.medicalCondition))).sort();
}
