/** Monta o link `wa.me` com a mensagem já preenchida. Só dígitos no número; texto codificado para URL. */
export function buildWhatsAppUrl(phone: string, message = ""): string {
  const digits = phone.replace(/\D/g, "");
  const base = `https://wa.me/${digits}`;
  return message.trim() ? `${base}?text=${encodeURIComponent(message.trim())}` : base;
}
