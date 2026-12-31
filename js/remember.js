// One small choice that this device remembers, such as the sound setting. Game progress is never kept here.
// If the browser cannot save it, the choice still counts until the page closes.
export function remembered(name) {
  let unsaved = null;
  return {
    get() {
      if (unsaved !== null) return unsaved;
      try {
        return globalThis.localStorage.getItem(name);
      } catch {
        return null;
      }
    },
    set(value) {
      try {
        globalThis.localStorage.setItem(name, value);
        unsaved = null;
      } catch {
        unsaved = value;
      }
    },
  };
}
