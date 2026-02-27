import { EventBus } from '../services/event-bus.js';
import { StateManager } from '../services/state-manager.js';
import { FilterEngine } from '../services/filter-engine.js';
import { Persistence } from '../services/persistence.js';
import { uid } from '../utils/dom-utils.js';
import { escapeHtml } from '../utils/dom-utils.js';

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
  .btn.active {
    background: var(--color-accent);
    color: #fff;
    border-color: var(--color-accent);
  }
  .badge {
    display: none;
    background: var(--color-accent);
    color: #fff;
    font-size: 9px;
    font-weight: 700;
    padding: 0 5px;
    border-radius: 8px;
    line-height: 16px;
    min-width: 16px;
    text-align: center;
  }
  .badge.visible {
    display: inline-block;
  }
  .dropdown {
    display: none;
    position: absolute;
    top: 100%;
    left: 0;
    z-index: 100;
    width: 420px;
    max-height: 500px;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    box-shadow: var(--shadow-lg);
    overflow: hidden;
    flex-direction: column;
  }
  .dropdown.open {
    display: flex;
  }
  .rules-list {
    max-height: 320px;
    overflow-y: auto;
    padding: 8px;
  }
  .rule {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 8px;
    border-radius: var(--radius-sm);
    margin-bottom: 4px;
    background: var(--color-surface-alt);
    font-size: 11px;
  }
  .rule .mode-badge {
    font-size: 9px;
    padding: 2px 6px;
    border-radius: 3px;
    font-weight: 700;
    text-transform: uppercase;
    flex-shrink: 0;
  }
  .mode-badge.exclude {
    background: rgba(229,115,115,0.15);
    color: var(--color-danger, #e57373);
  }
  .mode-badge.include {
    background: rgba(100,181,246,0.15);
    color: var(--color-accent);
  }
  .rule .desc {
    flex: 1;
    font-family: var(--font-mono);
    font-size: 10px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--color-text);
  }
  .rule .toggle-btn {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 14px;
    padding: 0 2px;
    color: var(--color-text-muted);
    flex-shrink: 0;
  }
  .rule .toggle-btn:hover {
    color: var(--color-text);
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
  .rule.disabled {
    opacity: 0.45;
  }
  .add-form {
    padding: 10px;
    border-top: 1px solid var(--color-border-light);
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .add-form .form-row {
    display: flex;
    gap: 6px;
    align-items: center;
  }
  .add-form select, .add-form input[type="text"] {
    padding: 5px 6px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: var(--color-surface);
    color: var(--color-text);
    font-size: 11px;
    box-sizing: border-box;
  }
  .add-form select:focus, .add-form input[type="text"]:focus {
    border-color: var(--color-accent);
    outline: none;
  }
  .add-form .col-select { flex: 1; }
  .add-form .op-select { width: 130px; }
  .add-form .mode-select { width: 90px; }
  .add-form .val-input { flex: 1; font-family: var(--font-mono); }
  .add-form .add-btn {
    padding: 5px 14px;
    background: var(--color-accent);
    color: #fff;
    border: none;
    border-radius: var(--radius-sm);
    font-size: 11px;
    cursor: pointer;
    flex-shrink: 0;
  }
  .add-form .add-btn:hover {
    background: var(--color-accent-hover);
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
  .clear-all {
    padding: 6px 10px;
    border-top: 1px solid var(--color-border-light);
    text-align: right;
    flex-shrink: 0;
  }
  .clear-all button {
    background: none;
    border: none;
    color: var(--color-danger, #e57373);
    font-size: 11px;
    cursor: pointer;
    padding: 3px 8px;
  }
  .clear-all button:hover {
    text-decoration: underline;
  }
</style>
<button class="btn" id="toggle">🔽 Filters <span class="badge"></span></button>
<div class="dropdown">
  <div class="rules-list"></div>
  <div class="add-form">
    <div class="form-row">
      <select class="mode-select" id="mode-select">
        <option value="exclude">Exclude</option>
        <option value="include">Include</option>
      </select>
      <select class="col-select" id="col-select">
        <option value="">Column...</option>
      </select>
    </div>
    <div class="form-row">
      <select class="op-select" id="op-select"></select>
      <input type="text" class="val-input" id="val-input" placeholder="Value...">
      <button class="add-btn" id="add-btn">Add</button>
    </div>
    <div class="error" id="error-msg"></div>
  </div>
  <div class="clear-all" id="clear-all-section" style="display:none">
    <button id="clear-all-btn">Clear All Filters</button>
  </div>
</div>
`;

class FilterManager extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
    this._isOpen = false;
  }

  connectedCallback() {
    this._toggleBtn = this.shadowRoot.getElementById('toggle');
    this._badge = this.shadowRoot.querySelector('.badge');
    this._dropdown = this.shadowRoot.querySelector('.dropdown');
    this._rulesList = this.shadowRoot.querySelector('.rules-list');
    this._modeSelect = this.shadowRoot.getElementById('mode-select');
    this._colSelect = this.shadowRoot.getElementById('col-select');
    this._opSelect = this.shadowRoot.getElementById('op-select');
    this._valInput = this.shadowRoot.getElementById('val-input');
    this._addBtn = this.shadowRoot.getElementById('add-btn');
    this._errorMsg = this.shadowRoot.getElementById('error-msg');
    this._clearAllSection = this.shadowRoot.getElementById('clear-all-section');
    this._clearAllBtn = this.shadowRoot.getElementById('clear-all-btn');

    // Populate operator select
    for (const op of FilterEngine.OPERATORS) {
      const opt = document.createElement('option');
      opt.value = op.value;
      opt.textContent = op.label;
      this._opSelect.appendChild(opt);
    }

    // Toggle dropdown
    this._toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._isOpen = !this._isOpen;
      this._dropdown.classList.toggle('open', this._isOpen);
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (this._isOpen && !this.contains(e.target) && !this.shadowRoot.contains(e.composedPath()[0])) {
        this._isOpen = false;
        this._dropdown.classList.remove('open');
      }
    });

    // Show/hide value input based on operator
    this._opSelect.addEventListener('change', () => {
      const op = this._opSelect.value;
      const hidden = op === 'is-empty' || op === 'not-empty';
      this._valInput.style.display = hidden ? 'none' : '';
    });

    this._addBtn.addEventListener('click', () => this._addRule());
    this._valInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this._addRule();
    });

    this._clearAllBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      StateManager.setFilterRules([]);
      Persistence.saveFilters([]);
    });

    EventBus.on('filters-changed', () => this._renderRules());
    EventBus.on('file-loaded', () => { this._buildColumnOptions(); this._renderRules(); });

    this._buildColumnOptions();
    this._renderRules();
  }

  _buildColumnOptions() {
    this._colSelect.innerHTML = '<option value="">Column...</option>';
    for (const h of StateManager.headers) {
      const opt = document.createElement('option');
      opt.value = h;
      opt.textContent = h;
      this._colSelect.appendChild(opt);
    }
  }

  _addRule() {
    const column = this._colSelect.value;
    const operator = this._opSelect.value;
    const mode = this._modeSelect.value;
    const value = this._valInput.value;

    if (!column) {
      this._showError('Select a column');
      return;
    }

    const needsVal = operator !== 'is-empty' && operator !== 'not-empty';
    if (needsVal && !value.trim()) {
      this._showError('Enter a value');
      return;
    }

    // Validate regex
    if (operator === 'regex') {
      try { new RegExp(value); }
      catch (err) {
        this._showError(`Invalid regex: ${err.message}`);
        return;
      }
    }

    this._errorMsg.classList.remove('visible');

    StateManager.addFilterRule({
      id: uid(),
      column,
      operator,
      value: needsVal ? value : '',
      mode,
      enabled: true
    });
    Persistence.saveFilters(StateManager.filterRules);

    this._valInput.value = '';
  }

  _showError(msg) {
    this._errorMsg.textContent = msg;
    this._errorMsg.classList.add('visible');
  }

  _renderRules() {
    const rules = StateManager.filterRules;

    // Update badge
    const active = rules.filter(r => r.enabled !== false).length;
    if (active > 0) {
      this._badge.textContent = active;
      this._badge.classList.add('visible');
      this._toggleBtn.classList.add('active');
    } else {
      this._badge.classList.remove('visible');
      this._toggleBtn.classList.remove('active');
    }

    // Clear-all section
    this._clearAllSection.style.display = rules.length > 0 ? '' : 'none';

    if (rules.length === 0) {
      this._rulesList.innerHTML = '<div class="empty">No filter rules. Add one below or right-click a row # to filter by value.</div>';
      return;
    }

    this._rulesList.innerHTML = '';
    for (const rule of rules) {
      const div = document.createElement('div');
      div.className = 'rule' + (rule.enabled === false ? ' disabled' : '');

      // Mode badge
      const modeBadge = document.createElement('span');
      modeBadge.className = `mode-badge ${rule.mode}`;
      modeBadge.textContent = rule.mode;
      div.appendChild(modeBadge);

      // Description
      const desc = document.createElement('span');
      desc.className = 'desc';
      const opLabel = FilterEngine.OPERATORS.find(o => o.value === rule.operator)?.label || rule.operator;
      const valPart = (rule.operator === 'is-empty' || rule.operator === 'not-empty')
        ? ''
        : ` "${this._truncate(rule.value, 25)}"`;
      desc.textContent = `${rule.column} ${opLabel}${valPart}`;
      desc.title = `${rule.column} ${opLabel} ${rule.value}`;
      div.appendChild(desc);

      // Toggle enable/disable
      const toggleBtn = document.createElement('button');
      toggleBtn.className = 'toggle-btn';
      toggleBtn.textContent = rule.enabled === false ? '○' : '●';
      toggleBtn.title = rule.enabled === false ? 'Enable rule' : 'Disable rule';
      toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        StateManager.updateFilterRule(rule.id, { enabled: !(rule.enabled !== false) });
        Persistence.saveFilters(StateManager.filterRules);
      });
      div.appendChild(toggleBtn);

      // Delete
      const delBtn = document.createElement('button');
      delBtn.className = 'delete-btn';
      delBtn.textContent = '✕';
      delBtn.title = 'Remove rule';
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        StateManager.removeFilterRule(rule.id);
        Persistence.saveFilters(StateManager.filterRules);
      });
      div.appendChild(delBtn);

      this._rulesList.appendChild(div);
    }
  }

  _truncate(str, max) {
    if (!str) return '';
    return str.length > max ? str.slice(0, max) + '…' : str;
  }
}

customElements.define('filter-manager', FilterManager);
