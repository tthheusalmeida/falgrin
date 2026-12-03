/**
 * Seletor personalizado: troca o <select> do navegador por um botão com lista de opções no estilo do site.
 * O <select> original continua na página (escondido) e guarda o valor, então o formulário não muda. Sem JavaScript,
 * o <select> nativo segue funcionando. Teclado: setas, Home/End, Enter/Espaço, Esc e busca digitando.
 */
import { matchByTyping, moveIndex } from "../lib/listbox.ts";

let uid = 0;

export function initSelects(): void {
  document.querySelectorAll<HTMLSelectElement>("select[data-custom-select]").forEach(enhance);
}

function enhance(native: HTMLSelectElement): void {
  const id = `cs-${++uid}`;
  const options = [...native.options].filter((option) => !option.disabled || option.value !== "");
  const placeholder = [...native.options].find((option) => option.value === "")?.textContent ?? "";
  const label = native.id ? document.querySelector<HTMLElement>(`label[for="${native.id}"]`) : null;
  if (label && !label.id) label.id = `${id}-label`;

  const root = document.createElement("div");
  root.className = "select";
  const button = document.createElement("button");
  button.type = "button";
  button.className = "select__button";
  button.setAttribute("role", "combobox");
  button.setAttribute("aria-haspopup", "listbox");
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-controls", `${id}-list`);
  if (label) button.setAttribute("aria-labelledby", label.id);
  const describedBy = native.getAttribute("aria-describedby");
  if (describedBy) button.setAttribute("aria-describedby", describedBy);
  const value = document.createElement("span");
  value.className = "select__value";
  button.append(value);
  button.insertAdjacentHTML(
    "beforeend",
    '<svg class="select__chevron icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  );

  const list = document.createElement("ul");
  list.className = "select__list";
  list.id = `${id}-list`;
  list.setAttribute("role", "listbox");
  if (label) list.setAttribute("aria-labelledby", label.id);
  list.tabIndex = -1;
  const items = options.map((option, index) => {
    const item = document.createElement("li");
    item.className = "select__option";
    item.id = `${id}-opt-${index}`;
    item.setAttribute("role", "option");
    item.dataset.value = option.value;
    item.textContent = option.textContent;
    list.append(item);
    return item;
  });

  native.classList.add("select__native");
  native.tabIndex = -1;
  native.setAttribute("aria-hidden", "true");
  native.before(root);
  root.append(button, list, native);

  let active = -1;
  let typed = "";
  let typedTimer = 0;
  const selectedIndex = () => options.findIndex((option) => option.value === native.value);

  const render = () => {
    const index = selectedIndex();
    value.textContent = index >= 0 ? options[index].textContent : placeholder;
    root.classList.toggle("is-empty", index < 0);
    items.forEach((item, i) => item.setAttribute("aria-selected", String(i === index)));
  };
  const setActive = (index: number) => {
    active = index;
    items.forEach((item, i) => item.classList.toggle("is-active", i === index));
    if (index >= 0) {
      button.setAttribute("aria-activedescendant", items[index].id);
      items[index].scrollIntoView({ block: "nearest" });
    } else button.removeAttribute("aria-activedescendant");
  };
  const isOpen = () => root.classList.contains("is-open");
  const open = () => {
    if (isOpen()) return;
    // abre para cima quando falta espaço embaixo
    const room = window.innerHeight - button.getBoundingClientRect().bottom;
    root.classList.toggle("is-up", room < list.scrollHeight + 24);
    root.classList.add("is-open");
    button.setAttribute("aria-expanded", "true");
    setActive(Math.max(0, selectedIndex()));
  };
  const close = () => {
    root.classList.remove("is-open");
    button.setAttribute("aria-expanded", "false");
    setActive(-1);
  };
  const choose = (index: number) => {
    const option = options[index];
    if (option && native.value !== option.value) {
      native.value = option.value;
      native.dispatchEvent(new Event("input", { bubbles: true }));
      native.dispatchEvent(new Event("change", { bubbles: true }));
    }
    render();
    close();
    button.focus();
  };

  button.addEventListener("click", () => (isOpen() ? close() : open()));
  button.addEventListener("keydown", (event) => {
    const { key } = event;
    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(key)) {
      event.preventDefault();
      if (!isOpen()) return open();
      return setActive(moveIndex(active, key, items.length));
    }
    if (key === "Enter" || key === " ") {
      event.preventDefault();
      return isOpen() ? choose(active) : open();
    }
    if (key === "Escape" && isOpen()) {
      event.preventDefault();
      return close();
    }
    if (key === "Tab") return close();
    if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      typed += key;
      window.clearTimeout(typedTimer);
      typedTimer = window.setTimeout(() => (typed = ""), 600);
      const found = matchByTyping(options.map((option) => option.textContent ?? ""), typed, typed.length > 1 ? active - 1 : active);
      if (found >= 0) {
        if (!isOpen()) open();
        setActive(found);
      }
    }
  });
  list.addEventListener("mousemove", (event) => {
    const index = items.indexOf((event.target as HTMLElement).closest<HTMLElement>(".select__option") as HTMLLIElement);
    if (index >= 0 && index !== active) setActive(index);
  });
  list.addEventListener("click", (event) => {
    const index = items.indexOf((event.target as HTMLElement).closest<HTMLElement>(".select__option") as HTMLLIElement);
    if (index >= 0) choose(index);
  });
  list.addEventListener("mousedown", (event) => event.preventDefault()); // não tira o foco do botão
  document.addEventListener("pointerdown", (event) => {
    if (isOpen() && !root.contains(event.target as Node)) close();
  });
  button.addEventListener("blur", () => close());

  // o resto da página continua usando o <select>: foco (ex.: erro de validação), valor (ex.: ?interesse=) e erro
  native.addEventListener("focus", () => button.focus());
  native.addEventListener("change", render);
  native.form?.addEventListener("reset", () => window.setTimeout(render));
  new MutationObserver(() => {
    const invalid = native.getAttribute("aria-invalid");
    if (invalid) button.setAttribute("aria-invalid", invalid);
    else button.removeAttribute("aria-invalid");
  }).observe(native, { attributes: true, attributeFilter: ["aria-invalid"] });

  render();
}
