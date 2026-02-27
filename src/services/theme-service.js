import { EventBus } from './event-bus.js';

const STORAGE_KEY = 'logview:theme';

class ThemeServiceClass {
  constructor() {
    this._explicit = false;
    this._mql = window.matchMedia('(prefers-color-scheme: dark)');
  }

  init() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      this._explicit = true;
      this._apply(stored);
    } else {
      this._apply(this._mql.matches ? 'dark' : 'light');
      this._mql.addEventListener('change', (e) => {
        if (!this._explicit) this._apply(e.matches ? 'dark' : 'light');
      });
    }
  }

  getTheme() {
    return document.documentElement.dataset.theme || 'light';
  }

  setTheme(theme) {
    this._explicit = true;
    localStorage.setItem(STORAGE_KEY, theme);
    this._apply(theme);
  }

  toggle() {
    this.setTheme(this.getTheme() === 'dark' ? 'light' : 'dark');
  }

  _apply(theme) {
    document.documentElement.dataset.theme = theme;
    EventBus.emit('theme-changed', theme);
  }
}

export const ThemeService = new ThemeServiceClass();
