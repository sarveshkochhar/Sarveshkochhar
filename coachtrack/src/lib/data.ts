import { createClient } from "@/lib/supabase/server";
import type { Attendance, Batch, Fee, Student, TestScore } from "@/lib/database.types";

// MVP scope: one teacher manages one batch. If a teacher ever creates more
// than one, this just returns the first -- the schema already supports many.
export async function getCurrentBatch(): Promise<Batch | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("batches")
    .select("*")
    .eq("teacher_id", user.id)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  return data as Batch | null;
}

export async function getStudents(batchId: string): Promise<Student[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("students")
    .select("*")
    .eq("batch_id", batchId)
    .order("name", { ascending: true });
  return (data as Student[]) ?? [];
}

export async function getFeesForBatch(batchId: string): Promise<(Fee & { student: Student })[]> {
  const supabase = await createClient();
  await supabase.rpc("refresh_overdue_fees");

  const { data } = await supabase
    .from("fees")
    .select("*, student:students!inner(*)")
    .eq("students.batch_id", batchId)
    .order("due_date", { ascending: true });

  return (data as (Fee & { student: Student })[]) ?? [];
}

export async function getAttendanceLast30Days(
  batchId: string
): Promise<Record<string, Attendance[]>> {
  const supabase = await createClient();
  const since = new Date();
  since.setDate(since.getDate() - 30);

  const { data } = await supabase
    .from("attendance")
    .select("*, student:students!inner(*)")
    .eq("students.batch_id", batchId)
    .gte("date", since.toISOString().slice(0, 10));

  const byStudent: Record<string, Attendance[]> = {};
  for (const row of (data as (Attendance & { student: Student })[]) ?? []) {
    byStudent[row.student_id] = byStudent[row.student_id] ?? [];
    byStudent[row.student_id].push(row);
  }
  return byStudent;
}

export async function getAttendanceForDate(
  batchId: string,
  date: string
): Promise<Record<string, Attendance>> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("attendance")
    .select("*, student:students!inner(*)")
    .eq("students.batch_id", batchId)
    .eq("date", date);

  const byStudent: Record<string, Attendance> = {};
  for (const row of (data as (Attendance & { student: Student })[]) ?? []) {
    byStudent[row.student_id] = row;
  }
  return byStudent;
}

export async function getTestScores(batchId: string): Promise<Record<string, TestScore[]>> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("test_scores")
    .select("*, student:students!inner(*)")
    .eq("students.batch_id", batchId)
    .order("date", { ascending: false });

  const byStudent: Record<string, TestScore[]> = {};
  for (const row of (data as (TestScore & { student: Student })[]) ?? []) {
    byStudent[row.student_id] = byStudent[row.student_id] ?? [];
    byStudent[row.student_id].push(row);
  }
  return byStudent;
}

export async function getOrCreateParentLink(studentId: string): Promise<string> {
  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("parent_links")
    .select("token")
    .eq("student_id", studentId)
    .maybeSingle();

  if (existing) return existing.token;

  const { data: created } = await supabase
    .from("parent_links")
    .insert({ student_id: studentId })
    .select("token")
    .single();

  return created!.token;
}
