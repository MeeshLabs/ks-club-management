/**
 * Sri Lankan WhatsApp numbers -> the username used to sign in.
 * Username = digits only, international format, no "+": 94771234567
 */
export function normalizeLkWhatsapp(input: string): string {
  let d = input.replace(/[^\d+]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  if (d.startsWith("0094")) d = d.slice(2);
  if (d.startsWith("0")) d = "94" + d.slice(1);
  else if (/^7\d{8}$/.test(d)) d = "94" + d;
  if (!/^947\d{8}$/.test(d)) {
    throw new Error(`Not a valid Sri Lankan mobile number: "${input}"`);
  }
  return d;
}

/** Click-to-chat link used by the reminder screen (no WhatsApp API needed). */
export function whatsappLink(e164Digits: string, message: string): string {
  return `https://wa.me/${e164Digits}?text=${encodeURIComponent(message)}`;
}
