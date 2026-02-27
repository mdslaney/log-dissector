import { EventBus } from '../services/event-bus.js';
import { StateManager } from '../services/state-manager.js';
import { Persistence } from '../services/persistence.js';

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
    width: 280px;
    max-height: 400px;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    box-shadow: var(--shadow-lg);
    overflow: hidden;
  }
  .dropdown.open {
    display: block;
  }
  .controls {
    display: flex;
    gap: 4px;
    padding: 8px;
    border-bottom: 1px solid var(--color-border-light);
  }
  .controls button {
    flex: 1;
    padding: 4px 8px;
    font-size: 11px;
    background: var(--color-surface-alt);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    color: var(--color-text);
    cursor: pointer;
  }
  .controls button:hover {
    border-color: var(--color-accent);
  }
  .filter-input {
    display: block;
    width: 100%;
    padding: 6px 8px;
    border: none;
    border-bottom: 1px solid var(--color-border-light);
    background: var(--color-surface);
    color: var(--color-text);
    font-size: 12px;
    outline: none;
  }
  .filter-input::placeholder {
    color: var(--color-text-muted);
  }
  .list {
    max-height: 320px;
    overflow-y: auto;
    padding: 4px 0;
  }
  .item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 4px 10px;
    font-size: 12px;
    cursor: pointer;
    color: var(--color-text);
  }
  .item:hover {
    background: var(--color-row-hover);
  }
  .item input[type="checkbox"] {
    flex-shrink: 0;
    accent-color: var(--color-accent);
  }
  .item label {
    cursor: pointer;
    font-family: var(--font-mono);
    font-size: 11px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
</style>
<button class="btn" id="toggle">⊞ Columns</button>
<div class="dropdown">
  <div class="controls">
    <button id="select-all">Select All</button>
    <button id="deselect-all">Deselect All</button>
  </div>
  <input type="text" class="filter-input" placeholder="Filter columns...">
  <div class="list"></div>
</div>
`;

class ColumnSelector extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
    this._isOpen = false;
  }

  connectedCallback() {
    this._toggle = this.shadowRoot.getElementById('toggle');
    this._dropdown = this.shadowRoot.querySelector('.dropdown');
    this._list = this.shadowRoot.querySelector('.list');
    this._filterInput = this.shadowRoot.querySelector('.filter-input');

    this._toggle.addEventListener('click', (e) => {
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

    this.shadowRoot.getElementById('select-all').addEventListener('click', () => {
      StateManager.setVisibleColumns([...StateManager.headers]);
      Persistence.saveColumns(StateManager.visibleColumns);
      this._buildList();
    });

    this.shadowRoot.getElementById('deselect-all').addEventListener('click', () => {
      StateManager.setVisibleColumns([]);
      Persistence.saveColumns(StateManager.visibleColumns);
      this._buildList();
    });

    this._filterInput.addEventListener('input', () => this._buildList());

    EventBus.on('file-loaded', () => this._buildList());
  }

  _buildList() {
    this._list.innerHTML = '';
    const filter = (this._filterInput.value || '').toLowerCase();
    const visible = new Set(StateManager.visibleColumns);

    for (const header of StateManager.headers) {
      if (filter && !header.toLowerCase().includes(filter)) continue;

      const item = document.createElement('div');
      item.className = 'item';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = visible.has(header);
      cb.id = `col-${header}`;

      const label = document.createElement('label');
      label.textContent = header;
      label.setAttribute('for', cb.id);

      cb.addEventListener('change', () => {
        if (cb.checked) {
          if (!StateManager.visibleColumns.includes(header)) {
            // Append new column to the end of current visible columns
            const newCols = [...StateManager.visibleColumns, header];
            StateManager.setVisibleColumns(newCols);
          }
        } else {
          StateManager.setVisibleColumns(StateManager.visibleColumns.filter(c => c !== header));
        }
        Persistence.saveColumns(StateManager.visibleColumns);
      });

      item.appendChild(cb);
      item.appendChild(label);
      this._list.appendChild(item);
    }
  }
}

customElements.define('column-selector', ColumnSelector);
