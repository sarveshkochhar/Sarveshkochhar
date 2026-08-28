"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function createBatch(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const name = String(formData.get("name") || "");
  const subject = String(formData.get("subject") || "");
  const schedule = String(formData.get("schedule") || "");

  await supabase.from("batches").insert({
    teacher_id: user!.id,
    name,
    subject,
    schedule,
  });

  revalidatePath("/dashboard");
  redirect("/dashboard");
}
