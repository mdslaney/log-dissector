import { EventBus } from '../services/event-bus.js';
import { StateManager } from '../services/state-manager.js';
import { Persistence } from '../services/persistence.js';
import { uid } from '../utils/dom-utils.js';

const template = document.createElement('template');
template.innerHTML = `
<style>
  :host {
    display: inline-block;
    position: relative;
  }
  .btn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 5px 10px;
    background: var(--color-surface-alt);
    color: var(--color-text);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    font-size: 12px;
    cursor: pointer;
    white-space: nowrap;
    transition: background 0.15s;
  }
  .btn:hover {
    background: var(--color-row-hover);
    border-color: var(--color-accent);
  }
  .dropdown {
    display: none;
    position: absolute;
    top: 100%;
    left: 0;
    z-index: 100;
    width: 340px;
    max-height: 450px;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    box-shadow: var(--shadow-lg);
    overflow: hidden;
  }
  .dropdown.open {
    display: block;
  }
  .rules-list {
    max-height: 300px;
    overflow-y: auto;
    padding: 8px;
  }
  .rule {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 8px;
    border-radius: var(--radius-sm);
    margin-bottom: 4px;
    background: var(--color-surface-alt);
  }
  .rule .swatch {
    width: 16px;
    height: 16px;
    border-radius: 3px;
    flex-shrink: 0;
    border: 1px solid var(--color-border);
  }
  .rule .pattern {
    flex: 1;
    font-family: var(--font-mono);
    font-size: 11px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--color-text);
  }
  .rule .type-badge {
    font-size: 9px;
    padding: 1px 5px;
    border-radius: 3px;
    background: var(--color-border-light);
    color: var(--color-text-secondary);
    text-transform: uppercase;
    font-weight: 600;
    flex-shrink: 0;
  }
  .rule .delete-btn {
    background: none;
    border: none;
    color: var(--color-text-muted);
    cursor: pointer;
    font-size: 14px;
    padding: 0 2px;
    flex-shrink: 0;
  }
  .rule .delete-btn:hover {
    color: var(--color-danger);
  }
  .add-form {
    padding: 10px;
    border-top: 1px solid var(--color-border-light);
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .add-form .row {
    display: flex;
    gap: 6px;
    align-items: center;
  }
  .add-form input[type="text"] {
    flex: 1;
    padding: 5px 8px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: var(--color-surface);
    color: var(--color-text);
    font-size: 12px;
    font-family: var(--font-mono);
    outline: none;
  }
  .add-form input[type="text"]:focus {
    border-color: var(--color-accent);
  }
  .add-form input[type="color"] {
    width: 30px;
    height: 28px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    padding: 1px;
    cursor: pointer;
    background: var(--color-surface);
  }
  .add-form select {
    padding: 5px 6px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: var(--color-surface);
    color: var(--color-text);
    font-size: 11px;
    cursor: pointer;
  }
  .add-form button {
    padding: 5px 14px;
    background: var(--color-accent);
    color: #fff;
    border: none;
    border-radius: var(--radius-sm);
    font-size: 12px;
    cursor: pointer;
    flex-shrink: 0;
  }
  .error {
    color: var(--color-danger);
    font-size: 11px;
    display: none;
  }
  .error.visible {
    display: block;
  }
  .empty {
    padding: 12px;
    text-align: center;
    color: var(--color-text-muted);
    font-size: 12px;
  }
</style>
<button class="btn" id="toggle">🎨 Highlights</button>
<div class="dropdown">
  <div class="rules-list"></div>
  <div class="add-form">
    <div class="row">
      <input type="text" id="pattern-input" placeholder="Pattern to highlight...">
      <select id="type-select">
        <option value="literal">Literal</option>
        <option value="regex">Regex</option>
      </select>
    </div>
    <div class="row">
      <input type="color" id="color-input" value="#ffeb3b">
      <button id="add-btn">Add Rule</button>
    </div>
    <div class="error" id="error-msg"></div>
  </div>
</div>
`;

class HighlightManager extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
    this._isOpen = false;
  }

  connectedCallback() {
    this._toggleBtn = this.shadowRoot.getElementById('toggle');
    this._dropdown = this.shadowRoot.querySelector('.dropdown');
    this._rulesList = this.shadowRoot.querySelector('.rules-list');
    this._patternInput = this.shadowRoot.getElementById('pattern-input');
    this._typeSelect = this.shadowRoot.getElementById('type-select');
    this._colorInput = this.shadowRoot.getElementById('color-input');
    this._addBtn = this.shadowRoot.getElementById('add-btn');
    this._errorMsg = this.shadowRoot.getElementById('error-msg');

    this._toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._isOpen = !this._isOpen;
      this._dropdown.classList.toggle('open', this._isOpen);
    });

    document.addEventListener('click', (e) => {
      if (this._isOpen && !this.contains(e.target) && !this.shadowRoot.contains(e.composedPath()[0])) {
        this._isOpen = false;
        this._dropdown.classList.remove('open');
      }
    });

    this._addBtn.addEventListener('click', () => this._addRule());
    this._patternInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this._addRule();
    });

    EventBus.on('highlights-changed', () => this._renderRules());
    EventBus.on('file-loaded', () => this._renderRules());

    // Initial render
    this._renderRules();
  }

  _addRule() {
    const pattern = this._patternInput.value.trim();
    if (!pattern) return;

    const type = this._typeSelect.value;
    const color = this._colorInput.value;

    // Validate regex
    if (type === 'regex') {
      try {
        new RegExp(pattern);
      } catch (err) {
        this._errorMsg.textContent = `Invalid regex: ${err.message}`;
        this._errorMsg.classList.add('visible');
        return;
      }
    }

    this._errorMsg.classList.remove('visible');

    StateManager.addHighlightRule({
      id: uid(),
      pattern,
      type,
      color
    });
    Persistence.saveHighlights(StateManager.highlightRules);
    this._patternInput.value = '';
  }

  _renderRules() {
    const rules = StateManager.highlightRules;
    if (rules.length === 0) {
      this._rulesList.innerHTML = '<div class="empty">No highlight rules yet</div>';
      return;
    }

    this._rulesList.innerHTML = '';
    for (const rule of rules) {
      const div = document.createElement('div');
      div.className = 'rule';

      div.innerHTML = `
        <div class="swatch" style="background:${rule.color}"></div>
        <span class="pattern" title="${rule.pattern}">${rule.pattern}</span>
        <span class="type-badge">${rule.type}</span>
      `;

      const delBtn = document.createElement('button');
      delBtn.className = 'delete-btn';
      delBtn.textContent = '✕';
      delBtn.title = 'Remove rule';
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        StateManager.removeHighlightRule(rule.id);
        Persistence.saveHighlights(StateManager.highlightRules);
      });

      div.appendChild(delBtn);
      this._rulesList.appendChild(div);
    }
  }
}

customElements.define('highlight-manager', HighlightManager);
