"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getOrCreateParentLink } from "@/lib/data";

export async function addStudent(formData: FormData) {
  const batchId = String(formData.get("batch_id") || "");
  const name = String(formData.get("name") || "");
  const parentName = String(formData.get("parent_name") || "");
  const parentPhone = String(formData.get("parent_phone") || "");

  const supabase = await createClient();
  await supabase.from("students").insert({
    batch_id: batchId,
    name,
    parent_name: parentName,
    parent_phone: parentPhone,
  });

  revalidatePath("/dashboard/students");
  revalidatePath("/dashboard");
}

export async function getParentLinkAction(studentId: string): Promise<string> {
  const token = await getOrCreateParentLink(studentId);
  const headersList = await headers();
  const origin =
    process.env.NEXT_PUBLIC_SITE_URL ??
    `${headersList.get("x-forwarded-proto") ?? "https"}://${headersList.get("host")}`;
  return `${origin}/parent/${token}`;
}
