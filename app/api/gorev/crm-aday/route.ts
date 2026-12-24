import { handleSchedule } from "@vercel/schedules";
import { adayCalistir } from "@/lib/crm/aday-arastirma";

export const maxDuration = 300;

/** Vercel Schedules tarafından 02.00-07.45 ve 15.00-22.45 arasında her 15 dakikada bir çağrılır; günün hedefi dolunca iş yapmadan döner. */
export const POST = handleSchedule(async () => {
  await adayCalistir(Date.now() + 280_000);
});
