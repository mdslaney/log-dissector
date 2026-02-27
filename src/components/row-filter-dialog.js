import { EventBus } from '../services/event-bus.js';
import { StateManager } from '../services/state-manager.js';
import { FilterEngine } from '../services/filter-engine.js';
import { Persistence } from '../services/persistence.js';

const template = document.createElement('template');
template.innerHTML = `
<style>
  :host {
    display: none;
    position: fixed;
    inset: 0;
    z-index: 5000;
    align-items: center;
    justify-content: center;
    background: rgba(0,0,0,0.4);
  }
  :host(.open) {
    display: flex;
  }
  .dialog {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    box-shadow: var(--shadow-lg);
    width: 700px;
    max-width: 90vw;
    max-height: 80vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .dialog-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 16px;
    border-bottom: 1px solid var(--color-border);
    flex-shrink: 0;
  }
  .dialog-header h3 {
    margin: 0;
    font-size: 14px;
    color: var(--color-text);
    font-weight: 600;
  }
  .dialog-header .row-badge {
    font-size: 11px;
    color: var(--color-accent);
    font-family: var(--font-mono);
    background: var(--color-surface-alt);
    padding: 2px 8px;
    border-radius: 10px;
    margin-left: 8px;
  }
  .close-btn {
    background: none;
    border: none;
    cursor: pointer;
    color: var(--color-text-muted);
    font-size: 16px;
    padding: 2px 6px;
  }
  .close-btn:hover {
    color: var(--color-text);
  }
  .filter-bar {
    padding: 8px 16px;
    border-bottom: 1px solid var(--color-border-light);
    flex-shrink: 0;
  }
  .filter-input {
    width: 100%;
    padding: 5px 8px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: var(--color-surface-alt);
    color: var(--color-text);
    font-size: 12px;
    box-sizing: border-box;
  }
  .filter-input:focus {
    border-color: var(--color-accent);
    outline: none;
  }
  .rows-container {
    flex: 1;
    overflow-y: auto;
    padding: 0;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12px;
  }
  thead th {
    position: sticky;
    top: 0;
    background: var(--color-surface-alt);
    padding: 6px 12px;
    text-align: left;
    font-weight: 600;
    font-size: 11px;
    color: var(--color-text-muted);
    text-transform: uppercase;
    border-bottom: 1px solid var(--color-border);
    z-index: 1;
  }
  tbody tr {
    border-bottom: 1px solid var(--color-border-light);
    transition: background 0.1s;
  }
  tbody tr:hover {
    background: var(--color-row-hover);
  }
  td {
    padding: 5px 12px;
    vertical-align: top;
  }
  td.col-name {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--color-accent);
    font-weight: 600;
    white-space: nowrap;
    width: 160px;
    min-width: 120px;
  }
  td.col-value {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--color-text);
    max-width: 300px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  td.col-value.empty-val {
    color: var(--color-text-muted);
    font-style: italic;
  }
  td.col-actions {
    white-space: nowrap;
    width: 1%;
  }
  .action-btn {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    padding: 2px 8px;
    background: var(--color-surface-alt);
    color: var(--color-text);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    font-size: 10px;
    cursor: pointer;
    white-space: nowrap;
    transition: background 0.1s, border-color 0.1s;
  }
  .action-btn:hover {
    background: var(--color-row-hover);
    border-color: var(--color-accent);
  }
  .action-btn.exclude {
    color: var(--color-danger, #e57373);
  }
  .action-btn.exclude:hover {
    border-color: var(--color-danger, #e57373);
  }
  .action-btn.include {
    color: var(--color-accent);
  }
  .action-btn.include:hover {
    border-color: var(--color-accent);
  }
  .action-menu {
    position: absolute;
    z-index: 10;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    box-shadow: var(--shadow);
    overflow: hidden;
    min-width: 170px;
  }
  .action-menu-item {
    padding: 6px 12px;
    font-size: 11px;
    cursor: pointer;
    color: var(--color-text);
    white-space: nowrap;
  }
  .action-menu-item:hover {
    background: var(--color-row-hover);
  }
  .action-menu-item.danger {
    color: var(--color-danger, #e57373);
  }
  .action-menu-sep {
    height: 1px;
    background: var(--color-border-light);
    margin: 2px 0;
  }
</style>
<div class="dialog">
  <div class="dialog-header">
    <div style="display:flex;align-items:center">
      <h3>Row Inspector</h3>
      <span class="row-badge"></span>
    </div>
    <button class="close-btn" title="Close">✕</button>
  </div>
  <div class="filter-bar">
    <input type="text" class="filter-input" placeholder="Filter columns...">
  </div>
  <div class="rows-container">
    <table>
      <thead><tr><th>Column</th><th>Value</th><th>Filter</th></tr></thead>
      <tbody></tbody>
    </table>
  </div>
</div>
`;

class RowFilterDialog extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
    this._rowIndex = -1;
    this._openMenu = null;
  }

  connectedCallback() {
    this._badge = this.shadowRoot.querySelector('.row-badge');
    this._filterInput = this.shadowRoot.querySelector('.filter-input');
    this._tbody = this.shadowRoot.querySelector('tbody');

    this.shadowRoot.querySelector('.close-btn').addEventListener('click', () => this._close());

    // Close on backdrop click (only when clicking outside the dialog)
    this.shadowRoot.addEventListener('click', (e) => {
      const dialog = this.shadowRoot.querySelector('.dialog');
      if (!dialog.contains(e.target)) this._close();
    });

    // ESC to close
    this._escHandler = (e) => {
      if (e.key === 'Escape') {
        if (this._openMenu) {
          this._closeMenu();
        } else {
          this._close();
        }
      }
    };

    this._filterInput.addEventListener('input', () => this._renderRows());

    EventBus.on('open-row-filter-dialog', (rowIndex) => this._open(rowIndex));

    // Close any open menu on outside click within our shadow
    this.shadowRoot.addEventListener('click', (e) => {
      if (this._openMenu && !this._openMenu.contains(e.target) && !e.target.closest('.action-btn')) {
        this._closeMenu();
      }
    });
  }

  _open(rowIndex) {
    this._rowIndex = rowIndex;
    this._badge.textContent = `Row #${rowIndex + 1}`;
    this._filterInput.value = '';
    this.classList.add('open');
    document.addEventListener('keydown', this._escHandler);
    this._renderRows();
    this._filterInput.focus();
  }

  _close() {
    this.classList.remove('open');
    this._closeMenu();
    document.removeEventListener('keydown', this._escHandler);
  }

  _closeMenu() {
    if (this._openMenu) {
      this._openMenu.remove();
      this._openMenu = null;
    }
  }

  _renderRows() {
    const row = StateManager.rows[this._rowIndex];
    if (!row) { this._tbody.innerHTML = ''; return; }

    const headers = StateManager.headers;
    const filter = (this._filterInput.value || '').toLowerCase();

    this._tbody.innerHTML = '';
    for (const col of headers) {
      if (filter && !col.toLowerCase().includes(filter)) continue;

      const val = row[col] || '';
      const tr = document.createElement('tr');

      // Column name
      const tdCol = document.createElement('td');
      tdCol.className = 'col-name';
      tdCol.textContent = col;
      tdCol.title = col;
      tr.appendChild(tdCol);

      // Value (truncated, not rendered)
      const tdVal = document.createElement('td');
      tdVal.className = 'col-value' + (val.trim() === '' ? ' empty-val' : '');
      tdVal.textContent = val.trim() === '' ? '(empty)' : val;
      tdVal.title = val;
      tr.appendChild(tdVal);

      // Actions
      const tdAct = document.createElement('td');
      tdAct.className = 'col-actions';

      // Quick exclude button
      const exBtn = document.createElement('button');
      exBtn.className = 'action-btn exclude';
      exBtn.textContent = '− Exclude';
      exBtn.title = 'Exclude rows where this column equals this value';
      exBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this._addFilter(col, val, 'exclude', 'equals');
      });
      tdAct.appendChild(exBtn);

      // More options button
      const moreBtn = document.createElement('button');
      moreBtn.className = 'action-btn';
      moreBtn.textContent = '▾ More';
      moreBtn.title = 'More filter options';
      moreBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this._showMenu(moreBtn, col, val);
      });
      tdAct.appendChild(moreBtn);

      tr.appendChild(tdAct);
      this._tbody.appendChild(tr);
    }
  }

  _showMenu(anchor, column, value) {
    this._closeMenu();

    const menu = document.createElement('div');
    menu.className = 'action-menu';

    const operators = FilterEngine.OPERATORS;

    // Exclude section
    const exHeader = document.createElement('div');
    exHeader.className = 'action-menu-item';
    exHeader.style.fontWeight = '600';
    exHeader.style.color = 'var(--color-text-muted)';
    exHeader.style.fontSize = '10px';
    exHeader.style.cursor = 'default';
    exHeader.textContent = '— EXCLUDE rows where —';
    menu.appendChild(exHeader);

    for (const op of operators) {
      const item = document.createElement('div');
      item.className = 'action-menu-item danger';
      item.textContent = `${column} ${op.label} ${this._needsValue(op.value) ? '"' + this._truncate(value, 30) + '"' : ''}`;
      item.addEventListener('click', () => {
        this._addFilter(column, value, 'exclude', op.value);
        this._closeMenu();
      });
      menu.appendChild(item);
    }

    // Separator
    const sep = document.createElement('div');
    sep.className = 'action-menu-sep';
    menu.appendChild(sep);

    // Include section
    const inHeader = document.createElement('div');
    inHeader.className = 'action-menu-item';
    inHeader.style.fontWeight = '600';
    inHeader.style.color = 'var(--color-text-muted)';
    inHeader.style.fontSize = '10px';
    inHeader.style.cursor = 'default';
    inHeader.textContent = '— INCLUDE only rows where —';
    menu.appendChild(inHeader);

    for (const op of operators) {
      const item = document.createElement('div');
      item.className = 'action-menu-item';
      item.textContent = `${column} ${op.label} ${this._needsValue(op.value) ? '"' + this._truncate(value, 30) + '"' : ''}`;
      item.addEventListener('click', () => {
        this._addFilter(column, value, 'include', op.value);
        this._closeMenu();
      });
      menu.appendChild(item);
    }

    // Position relative to anchor
    const rect = anchor.getBoundingClientRect();
    menu.style.position = 'fixed';
    menu.style.left = `${rect.left}px`;
    menu.style.top = `${rect.bottom + 2}px`;
    menu.style.maxHeight = '300px';
    menu.style.overflowY = 'auto';

    this.shadowRoot.appendChild(menu);
    this._openMenu = menu;

    // Adjust if menu goes off-screen
    requestAnimationFrame(() => {
      const menuRect = menu.getBoundingClientRect();
      if (menuRect.bottom > window.innerHeight) {
        menu.style.top = `${rect.top - menuRect.height - 2}px`;
      }
      if (menuRect.right > window.innerWidth) {
        menu.style.left = `${window.innerWidth - menuRect.width - 8}px`;
      }
    });
  }

  _needsValue(operator) {
    return operator !== 'is-empty' && operator !== 'not-empty';
  }

  _truncate(str, max) {
    if (!str) return '';
    return str.length > max ? str.slice(0, max) + '…' : str;
  }

  _addFilter(column, value, mode, operator) {
    const needsVal = operator !== 'is-empty' && operator !== 'not-empty';
    const rule = FilterEngine.createRule(
      column,
      operator,
      needsVal ? value : ''
    );

    if (mode === 'exclude') {
      // Wrap in a NOT group so the rule is negated
      const notGroup = FilterEngine.createGroup('AND');
      notGroup.negate = true;
      notGroup.children.push(rule);
      StateManager.addFilterNode(notGroup, 'root');
    } else {
      // Include: add rule directly to root AND group
      StateManager.addFilterNode(rule, 'root');
    }

    Persistence.saveFilters(StateManager.filterTree);
  }
}

customElements.define('row-filter-dialog', RowFilterDialog);
