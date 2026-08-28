"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function addTestScore(formData: FormData) {
  const studentId = String(formData.get("student_id") || "");
  const testName = String(formData.get("test_name") || "");
  const score = Number(formData.get("score") || 0);
  const totalMarks = Number(formData.get("total_marks") || 0);
  const date = String(formData.get("date") || new Date().toISOString().slice(0, 10));

  const supabase = await createClient();
  await supabase.from("test_scores").insert({
    student_id: studentId,
    test_name: testName,
    score,
    total_marks: totalMarks,
    date,
  });

  revalidatePath("/dashboard/scores");
  revalidatePath("/dashboard");
}
