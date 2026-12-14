/** Moves a book to the left as it opens, when its cover would not fit in the window. */
export function keepCoversInside(shelves: HTMLElement) {
  const makeRoom = (event: Event) => {
    const slot = (event.target as Element).closest<HTMLElement>(".slot");
    if (!slot) return;
    const box = slot.getBoundingClientRect();
    const height = slot.querySelector<HTMLElement>(".volume")!.offsetHeight;
    // Roughly what the turned book takes, perspective included.
    const right = box.left + height * 0.7 + box.width * 0.5;
    const over = right - document.documentElement.clientWidth + 12;
    slot.style.setProperty("--shift", `${over > 0 ? -over : 0}px`);
  };
  shelves.addEventListener("pointerover", makeRoom);
  shelves.addEventListener("focusin", makeRoom);
}
