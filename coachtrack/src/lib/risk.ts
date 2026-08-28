import type { Attendance, Fee, Student, TestScore } from "@/lib/database.types";

// Pure rule-based risk flags -- no ML. A student is "needs attention" if
// ANY of these hold:
//   - attendance below 75% over the last 30 days
//   - last 2 test scores trending downward
//   - fees overdue by 15+ days

export interface RiskInput {
  student: Student;
  attendance: Attendance[]; // last 30 days only
  fees: Fee[];
  testScores: TestScore[]; // most recent first
}

export interface RiskResult {
  student: Student;
  reasons: string[];
  attendancePct: number | null;
}

const ATTENDANCE_THRESHOLD = 75;
const FEE_OVERDUE_DAYS = 15;

export function attendancePercent(records: Attendance[]): number | null {
  if (records.length === 0) return null;
  const present = records.filter((r) => r.status === "present").length;
  return Math.round((present / records.length) * 100);
}

export function isScoreTrendingDown(scores: TestScore[]): boolean {
  // scores expected most-recent-first
  if (scores.length < 2) return false;
  const [latest, prev] = scores;
  const latestPct = (latest.score / latest.total_marks) * 100;
  const prevPct = (prev.score / prev.total_marks) * 100;
  return latestPct < prevPct;
}

export function daysOverdue(dueDate: string): number {
  const due = new Date(dueDate);
  const now = new Date();
  const diffMs = now.setHours(0, 0, 0, 0) - due.setHours(0, 0, 0, 0);
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

export function evaluateRisk(input: RiskInput): RiskResult {
  const reasons: string[] = [];
  const pct = attendancePercent(input.attendance);

  if (pct !== null && pct < ATTENDANCE_THRESHOLD) {
    reasons.push(`Attendance at ${pct}% (last 30 days)`);
  }

  if (isScoreTrendingDown(input.testScores)) {
    reasons.push("Last 2 test scores trending downward");
  }

  const badFee = input.fees.find(
    (f) => f.status !== "paid" && daysOverdue(f.due_date) >= FEE_OVERDUE_DAYS
  );
  if (badFee) {
    reasons.push(`Fee overdue by ${daysOverdue(badFee.due_date)} days`);
  }

  return { student: input.student, reasons, attendancePct: pct };
}
