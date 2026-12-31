// A stand-in for the browser's page, with only the parts that js/ uses.
class FakeElement {
  constructor(name) {
    this.name = name;
    this.children = [];
    this.attributes = {};
    this.listeners = {};
    this.ownText = '';
  }

  get textContent() {
    return this.ownText + this.children.map((child) => child.textContent).join('\n');
  }

  set textContent(text) {
    this.ownText = String(text);
    this.children = [];
  }

  append(...nodes) { this.children.push(...nodes); }
  replaceChildren(...nodes) { this.ownText = ''; this.children = nodes; }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  addEventListener(type, listener) { this.listeners[type] = listener; }
  contains(node) { return node === this || this.children.some((child) => child.contains(node)); }
  focus() { globalThis.document.activeElement = this; }

  all(name) {
    return this.children.flatMap((child) => [...(child.name === name ? [child] : []), ...child.all(name)]);
  }
}

export function openFakePage() {
  const listeners = {};
  globalThis.document = {
    activeElement: null,
    addEventListener: (type, listener) => { listeners[type] = listener; },
    createElement: (name) => new FakeElement(name),
    createElementNS: (_, name) => new FakeElement(name),
  };
  const [main, pitch, screen] = ['main', 'p', 'div'].map((name) => new FakeElement(name));
  main.append(pitch, screen);
  const nameOf = (button) => button.textContent.trim(); // An icon adds only blank space.
  const buttons = () => screen.all('button');
  return {
    main, pitch, screen,
    text: () => screen.textContent,
    buttons: () => buttons().map(nameOf),
    button: (text) => buttons().find((button) => nameOf(button) === text),
    // Presses a key anywhere on the page.
    key: (key, details) => listeners.keydown({ key, ...details }),
    // Presses a button as a player would. A disabled button does nothing.
    press(text) {
      const button = buttons().find((candidate) => nameOf(candidate) === text);
      if (!button) throw new Error(`There is no button called "${text}"`);
      if (button.disabled) return undefined;
      button.focus();
      return button.listeners.click();
    },
  };
}
