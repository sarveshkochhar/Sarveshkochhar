"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { AttendanceStatus } from "@/lib/database.types";

export async function markAttendance(studentId: string, date: string, status: AttendanceStatus) {
  const supabase = await createClient();
  await supabase
    .from("attendance")
    .upsert({ student_id: studentId, date, status }, { onConflict: "student_id,date" });

  revalidatePath("/dashboard/attendance");
  revalidatePath("/dashboard");
}
