/** Batches rapid writes — flush immediately when `immediate` is true. */
export class DebouncedSave {
  private timer?: ReturnType<typeof setTimeout>;

  constructor(
    private readonly delayMs: number,
    private readonly flush: () => void
  ) {}

  schedule(immediate = false): void {
    if (immediate) {
      this.cancel();
      this.flush();
      return;
    }

    this.cancel();
    this.timer = setTimeout(() => {
      this.timer = undefined;
      this.flush();
    }, this.delayMs);
  }

  cancel(): void {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = undefined;
    }
  }

  flushNow(): void {
    this.schedule(true);
  }
}
