import { handleSchedule } from "@vercel/schedules";
import { baglantiOku, parasutTanimli } from "@/lib/crm/parasut";
import { faturalariAl, hatayiYaz, pdfleriAl } from "@/lib/crm/parasut-esitle";

export const maxDuration = 300;

/** Vercel Schedules tarafından her gün 07.00'de (İstanbul) çağrılır (bkz. vercel.json). */
export const POST = handleSchedule(async () => {
  if (!parasutTanimli() || !(await baglantiOku())?.firma) return;
  try {
    console.log("crm-parasut", { fatura: await faturalariAl(), kalanPdf: await pdfleriAl(120_000) });
  } catch (e) {
    console.error("crm-parasut", await hatayiYaz(e));
  }
});
