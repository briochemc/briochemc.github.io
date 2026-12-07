// <widget-slot>: a live widget that stays out of the way until asked for.
//
// Closed, it is a small thumbnail button beside the entry's text. Opened, it
// unfolds a panel under the entry and only then imports the widget's module,
// so a page of entries costs nothing extra to load. The module is expected to
// export a factory that returns a DOM node.

class WidgetSlot extends HTMLElement {
  #loaded = false;

  connectedCallback() {
    this.querySelector(".widget-teaser")?.addEventListener("click", () => this.toggle());
    this.querySelector(".widget-close")?.addEventListener("click", () => this.toggle(false));
  }

  toggle(open = !this.hasAttribute("open")) {
    this.toggleAttribute("open", open);
    this.querySelector(".widget-teaser")?.setAttribute("aria-expanded", String(open));
    const panel = this.querySelector<HTMLElement>(".widget-panel")!;
    panel.inert = !open;
    if (open && !this.#loaded) this.load();
  }

  async load() {
    this.#loaded = true;
    const stage = this.querySelector<HTMLElement>(".widget-stage")!;
    const {module, factory, options} = this.dataset;
    try {
      const exports = await import(/* @vite-ignore */ module!);
      const node: Node = exports[factory!](options ? JSON.parse(options) : undefined);
      stage.replaceChildren(node);
      stage.dataset.state = "ready";
    } catch (error) {
      console.error(error);
      this.#loaded = false; // closing and reopening tries again
      stage.dataset.state = "failed";
      stage.querySelector(".widget-status")!.textContent = "The widget could not be loaded.";
    }
  }
}

customElements.define("widget-slot", WidgetSlot);
