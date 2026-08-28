"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { sendFeeReminder } from "@/lib/reminders";

export async function markFeePaid(feeId: string) {
  const supabase = await createClient();
  await supabase
    .from("fees")
    .update({ status: "paid", paid_date: new Date().toISOString().slice(0, 10) })
    .eq("id", feeId);

  revalidatePath("/dashboard/fees");
  revalidatePath("/dashboard");
}

export async function addFee(formData: FormData) {
  const studentId = String(formData.get("student_id") || "");
  const amount = Number(formData.get("amount") || 0);
  const dueDate = String(formData.get("due_date") || "");

  const supabase = await createClient();
  await supabase.from("fees").insert({
    student_id: studentId,
    amount,
    due_date: dueDate,
    status: "pending",
  });

  revalidatePath("/dashboard/fees");
  revalidatePath("/dashboard");
}

export async function sendReminderAction(feeId: string) {
  const supabase = await createClient();
  const { data: fee } = await supabase
    .from("fees")
    .select("*, student:students(*)")
    .eq("id", feeId)
    .single();

  if (!fee) return { ok: false, message: "Fee record not found" };

  const student = fee.student as { id: string; name: string; parent_name: string; parent_phone: string };

  const result = await sendFeeReminder({
    studentId: student.id,
    studentName: student.name,
    parentName: student.parent_name,
    parentPhone: student.parent_phone,
    amountDue: fee.amount,
    dueDate: fee.due_date,
  });

  return { ok: result.ok, message: `Reminder sent to ${student.parent_name}` };
}
