import { ThemeService } from '../services/theme-service.js';
import { EventBus } from '../services/event-bus.js';

const template = document.createElement('template');
template.innerHTML = `
<style>
  :host {
    display: inline-flex;
  }
  button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    background: var(--color-surface-alt);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    cursor: pointer;
    font-size: 16px;
    transition: background 0.15s;
    color: var(--color-text);
    padding: 0;
  }
  button:hover {
    background: var(--color-row-hover);
    border-color: var(--color-accent);
  }
</style>
<button title="Toggle theme">☀️</button>
`;

class ThemeToggle extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
  }

  connectedCallback() {
    this._btn = this.shadowRoot.querySelector('button');
    this._btn.addEventListener('click', () => ThemeService.toggle());
    EventBus.on('theme-changed', (theme) => this._updateIcon(theme));
    this._updateIcon(ThemeService.getTheme());
  }

  _updateIcon(theme) {
    this._btn.textContent = theme === 'dark' ? '☀️' : '🌙';
    this._btn.title = `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`;
  }
}

customElements.define('theme-toggle', ThemeToggle);
