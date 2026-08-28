// Fee reminder dispatch. Stubbed for the pilot -- logs the "send" and lets
// the caller show a toast, instead of actually hitting WhatsApp/SMS.
//
// To wire in real Twilio later:
//   1. `npm install twilio`
//   2. Set TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN / TWILIO_WHATSAPP_FROM
//      in the environment.
//   3. Replace the body of `sendFeeReminder` below with a call to the
//      Twilio client's `messages.create`, keeping the same signature and
//      return shape so callers (the fees UI) don't need to change.

export interface FeeReminderInput {
  studentId: string;
  studentName: string;
  parentName: string;
  parentPhone: string;
  amountDue: number;
  dueDate: string;
}

export interface FeeReminderResult {
  ok: boolean;
  channel: "whatsapp" | "sms";
  message: string;
}

export async function sendFeeReminder(
  input: FeeReminderInput
): Promise<FeeReminderResult> {
  const message = `Hi ${input.parentName}, this is a reminder that Rs. ${input.amountDue} in fees for ${input.studentName} was due on ${new Date(
    input.dueDate
  ).toLocaleDateString("en-IN")}. Please pay at your earliest convenience.`;

  // --- Twilio integration point ---
  // const client = require("twilio")(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  // await client.messages.create({
  //   from: `whatsapp:${process.env.TWILIO_WHATSAPP_FROM}`,
  //   to: `whatsapp:${input.parentPhone}`,
  //   body: message,
  // });

  console.log(`[stub reminder -> WhatsApp] to ${input.parentPhone}: ${message}`);

  return { ok: true, channel: "whatsapp", message };
}
