/** Navegação por teclado de uma lista de opções (sem DOM): devolve o novo índice ativo, ou o mesmo se a tecla não mexe nele. */
export function moveIndex(current: number, key: string, count: number): number {
  if (count <= 0) return -1;
  switch (key) {
    case "ArrowDown":
      return Math.min(count - 1, current + 1);
    case "ArrowUp":
      return current < 0 ? 0 : Math.max(0, current - 1);
    case "Home":
      return 0;
    case "End":
      return count - 1;
    default:
      return current;
  }
}

/** Próxima opção cujo texto começa com `typed` (busca por digitação), a partir da seguinte à atual; -1 se não houver. */
export function matchByTyping(labels: readonly string[], typed: string, current: number): number {
  const wanted = typed.trim().toLocaleLowerCase("pt-BR");
  if (!wanted) return -1;
  for (let step = 1; step <= labels.length; step++) {
    const index = (current + step + labels.length) % labels.length;
    if (labels[index].toLocaleLowerCase("pt-BR").startsWith(wanted)) return index;
  }
  return -1;
}
