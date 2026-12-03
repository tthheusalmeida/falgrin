/**
 * Formulário de contato: valida, mostra erros por campo e, se estiver tudo certo, abre o WhatsApp com a mensagem pronta.
 * Oferece e-mail e cópia como alternativas, caso o WhatsApp não abra. Nada é enviado a servidor.
 */
import { CONTACT } from "../config/company.ts";
import { INTEREST_OPTIONS, composeMessage, isSpam, validateContact, type ContactErrors, type ContactField, type ContactInput } from "../lib/contact-form.ts";
import { buildWhatsAppUrl } from "../lib/whatsapp.ts";

export function initContactForm(): void {
  const root = document.querySelector<HTMLElement>("[data-contact]");
  const form = root?.querySelector<HTMLFormElement>("[data-contact-form]");
  const result = root?.querySelector<HTMLElement>("[data-contact-result]");
  if (!root || !form || !result) return;

  prefillInterest(form);
  bindMessageCounter(form);

  form.addEventListener("input", (event) => clearError(form, (event.target as HTMLElement).getAttribute("name")));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = readInput(form);
    const errors = validateContact(input);

    if (Object.keys(errors).length > 0) {
      showErrors(form, errors);
      return;
    }
    showResult(form, result, input, isSpam(input));
  });

  result.querySelector("[data-result-reset]")?.addEventListener("click", () => {
    result.hidden = true;
    form.hidden = false;
    form.reset();
    updateCounter(form);
    form.querySelector<HTMLElement>("input")?.focus();
  });
}

function readInput(form: HTMLFormElement): ContactInput {
  const data = new FormData(form);
  const text = (name: string) => String(data.get(name) ?? "");
  return {
    name: text("name"),
    email: text("email"),
    company: text("company"),
    phone: text("phone"),
    interest: text("interest"),
    message: text("message"),
    privacyAccepted: data.get("privacy") === "on",
    honeypot: text("website"),
  };
}

const FIELD_NAMES: Record<ContactField, string> = {
  name: "name",
  email: "email",
  company: "company",
  phone: "phone",
  interest: "interest",
  message: "message",
  privacyAccepted: "privacy",
  honeypot: "website",
};

function showErrors(form: HTMLFormElement, errors: ContactErrors): void {
  let firstInvalid: HTMLElement | null = null;
  for (const [field, message] of Object.entries(errors) as [ContactField, string][]) {
    const control = form.elements.namedItem(FIELD_NAMES[field]) as HTMLElement | null;
    const slot = form.querySelector<HTMLElement>(`[data-error-for="${field}"]`);
    if (slot) slot.textContent = message;
    control?.setAttribute("aria-invalid", "true");
    firstInvalid ??= control;
  }
  firstInvalid?.focus();
}

function clearError(form: HTMLFormElement, name: string | null): void {
  if (!name) return;
  const field = (Object.keys(FIELD_NAMES) as ContactField[]).find((key) => FIELD_NAMES[key] === name);
  if (!field) return;
  form.querySelector<HTMLElement>(`[data-error-for="${field}"]`)?.replaceChildren();
  (form.elements.namedItem(name) as HTMLElement | null)?.removeAttribute("aria-invalid");
}

/** Mostra o resultado; com `silent` (robô) finge sucesso sem abrir nada, para não expor a regra. */
function showResult(form: HTMLFormElement, result: HTMLElement, input: ContactInput, silent: boolean): void {
  const message = composeMessage(input);
  const whatsapp = buildWhatsAppUrl(CONTACT.whatsapp, message);
  const mail = `mailto:${CONTACT.commercialEmail}?subject=${encodeURIComponent("Contato pelo site da Falgrin")}&body=${encodeURIComponent(message)}`;

  setText(result, "[data-result-title]", "Mensagem pronta!");
  setText(result, "[data-result-text]", "Abrimos o WhatsApp com a sua mensagem. Se a janela não abriu, use uma das opções abaixo.");
  result.dataset.state = "success";
  result.querySelector<HTMLAnchorElement>("[data-result-whatsapp]")?.setAttribute("href", whatsapp);
  result.querySelector<HTMLAnchorElement>("[data-result-mail]")?.setAttribute("href", mail);

  const copyButton = result.querySelector<HTMLButtonElement>("[data-result-copy]");
  if (copyButton) {
    copyButton.textContent = "Copiar mensagem";
    copyButton.onclick = async () => {
      try {
        await navigator.clipboard.writeText(message);
        copyButton.textContent = "Mensagem copiada";
      } catch {
        copyButton.textContent = "Não foi possível copiar";
      }
    };
  }

  form.hidden = true;
  result.hidden = false;
  result.focus();

  if (!silent) {
    const opened = window.open(whatsapp, "_blank", "noopener,noreferrer");
    if (!opened) {
      setText(result, "[data-result-title]", "Não conseguimos abrir o WhatsApp");
      setText(result, "[data-result-text]", "O navegador bloqueou a nova janela. Use o botão abaixo, envie por e-mail ou copie a mensagem.");
      result.dataset.state = "error";
    }
  }
}

function setText(scope: HTMLElement, selector: string, text: string): void {
  const element = scope.querySelector(selector);
  if (element) element.textContent = text;
}

/** `?interesse=Automação#contato` (vindo dos botões de serviço) já deixa o tipo de interesse escolhido. */
function prefillInterest(form: HTMLFormElement): void {
  const wanted = new URLSearchParams(window.location.search).get("interesse");
  const select = form.elements.namedItem("interest") as HTMLSelectElement | null;
  if (wanted && select && (INTEREST_OPTIONS as readonly string[]).includes(wanted)) {
    select.value = wanted;
    select.dispatchEvent(new Event("change", { bubbles: true })); // atualiza o seletor personalizado
  }
}

function updateCounter(form: HTMLFormElement): void {
  const area = form.elements.namedItem("message") as HTMLTextAreaElement | null;
  const counter = form.querySelector("[data-message-count]");
  if (area && counter) counter.textContent = String(area.value.length);
}

function bindMessageCounter(form: HTMLFormElement): void {
  const area = form.elements.namedItem("message") as HTMLTextAreaElement | null;
  area?.addEventListener("input", () => updateCounter(form));
}
