/**
 * Regras do formulário de contato, sem DOM: validam os campos e compõem a mensagem que segue ao WhatsApp.
 * Nada é enviado a um servidor da Falgrin: o visitante revisa e envia a mensagem pelo próprio WhatsApp.
 */
export const INTEREST_OPTIONS = [
  "Desenvolvimento de software",
  "Landing page",
  "Inteligência artificial",
  "Automação",
  "Consultoria tecnológica",
  "HomeLab",
  "Mente Coletiva",
  "Outros",
] as const;

export type Interest = (typeof INTEREST_OPTIONS)[number];

export interface ContactInput {
  name: string;
  email: string;
  company: string;
  phone: string;
  interest: string;
  message: string;
  privacyAccepted: boolean;
  /** Campo-isca: pessoas não o veem; robôs costumam preenchê-lo. */
  honeypot: string;
}

export type ContactField = keyof ContactInput;
export type ContactErrors = Partial<Record<ContactField, string>>;

export const MESSAGE_LIMITS = { min: 10, max: 1000 } as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isValidPhone(value: string): boolean {
  const digits = value.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 13;
}

export function validateContact(input: ContactInput): ContactErrors {
  const errors: ContactErrors = {};
  const name = input.name.trim();
  const message = input.message.trim();

  if (name.length < 2) errors.name = "Informe seu nome.";
  if (!EMAIL_PATTERN.test(input.email.trim())) errors.email = "Informe um e-mail válido.";
  if (input.phone.trim() && !isValidPhone(input.phone)) errors.phone = "Informe o telefone com DDD.";
  if (!(INTEREST_OPTIONS as readonly string[]).includes(input.interest)) errors.interest = "Escolha o tipo de interesse.";
  if (message.length < MESSAGE_LIMITS.min) errors.message = `Conte um pouco mais (mínimo de ${MESSAGE_LIMITS.min} caracteres).`;
  else if (message.length > MESSAGE_LIMITS.max) errors.message = `Use no máximo ${MESSAGE_LIMITS.max} caracteres.`;
  if (!input.privacyAccepted) errors.privacyAccepted = "Confirme que leu a Política de Privacidade.";

  return errors;
}

export const isSpam = (input: ContactInput): boolean => input.honeypot.trim().length > 0;

const optionalLine = (label: string, value: string): string[] => (value.trim() ? [`${label}: ${value.trim()}`] : []);

/** Mensagem estruturada para o WhatsApp; campos opcionais vazios ficam de fora. */
export function composeMessage(input: ContactInput): string {
  return [
    "Olá! Vim pelo site da Falgrin.",
    "",
    `Nome: ${input.name.trim()}`,
    `E-mail: ${input.email.trim()}`,
    ...optionalLine("Empresa", input.company),
    ...optionalLine("Telefone", input.phone),
    `Interesse: ${input.interest}`,
    "",
    input.message.trim(),
  ].join("\n");
}
