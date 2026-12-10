/** tel: and WhatsApp links from a stored phone number like "+234 801 234 5678". */

export function telHref(phone: string | null): string | null {
  if (!phone) return null;
  const clean = phone.replace(/[^\d+]/g, "");
  return clean.length >= 7 ? `tel:${clean}` : null;
}

export function whatsappHref(phone: string | null, text?: string): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 7) return null;
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}
