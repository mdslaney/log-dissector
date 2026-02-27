import { EventBus } from '../services/event-bus.js';
import { StateManager } from '../services/state-manager.js';
import { SearchEngine } from '../services/search-engine.js';
import { HighlightEngine } from '../services/highlight-engine.js';
import { FilterEngine } from '../services/filter-engine.js';
import { debounce } from '../utils/dom-utils.js';

const template = document.createElement('template');
template.innerHTML = `
<style>
  :host {
    display: inline-flex;
    align-items: center;
  }
  .search-wrapper {
    display: flex;
    align-items: center;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    padding: 0 8px;
    gap: 6px;
    transition: border-color 0.15s;
  }
  .search-wrapper:focus-within {
    border-color: var(--color-accent);
  }
  .icon {
    font-size: 13px;
    opacity: 0.5;
    flex-shrink: 0;
  }
  input {
    border: none;
    outline: none;
    background: transparent;
    color: var(--color-text);
    font-size: 12px;
    padding: 5px 0;
    width: 200px;
    font-family: inherit;
  }
  input::placeholder {
    color: var(--color-text-muted);
  }
  .clear {
    cursor: pointer;
    font-size: 14px;
    opacity: 0.4;
    flex-shrink: 0;
    display: none;
    background: none;
    border: none;
    color: var(--color-text);
    padding: 0;
    line-height: 1;
  }
  .clear.visible {
    display: block;
  }
  .clear:hover {
    opacity: 0.8;
  }
</style>
<div class="search-wrapper">
  <span class="icon">🔍</span>
  <input type="text" placeholder="Search logs... (use /regex/flags for regex)" spellcheck="false">
  <button class="clear" title="Clear search">✕</button>
</div>
`;

class SearchBar extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
  }

  connectedCallback() {
    this._input = this.shadowRoot.querySelector('input');
    this._clearBtn = this.shadowRoot.querySelector('.clear');

    const doSearch = debounce(() => this._performSearch(), 300);
    this._input.addEventListener('input', () => {
      this._clearBtn.classList.toggle('visible', this._input.value.length > 0);
      doSearch();
    });

    this._clearBtn.addEventListener('click', () => {
      this._input.value = '';
      this._clearBtn.classList.remove('visible');
      this._performSearch();
    });

    EventBus.on('state-cleared', () => {
      this._input.value = '';
      this._clearBtn.classList.remove('visible');
    });

    EventBus.on('filter-mode-changed', () => this._performSearch());
    EventBus.on('sort-changed', () => this._performSearch());
    EventBus.on('filters-changed', () => this._performSearch());
    EventBus.on('file-loaded', () => this._performSearch());
  }

  _performSearch() {
    const query = this._input.value.trim();
    StateManager.setSearchQuery(query);
    let indices;
    if (!query) {
      indices = StateManager.rows.map((_, i) => i);
    } else {
      indices = SearchEngine.filter(query, StateManager.rows);
    }

    // Apply highlight-only filtering
    if (StateManager.highlightOnlyMode && StateManager.highlightRules.length > 0) {
      const rules = StateManager.highlightRules;
      const rows = StateManager.rows;
      const cols = StateManager.visibleColumns.length > 0 ? StateManager.visibleColumns : StateManager.headers;
      indices = indices.filter(rowIdx => {
        const row = rows[rowIdx];
        for (const col of cols) {
          const val = row[col] || '';
          if (HighlightEngine.hasMatch(val, rules)) return true;
        }
        return false;
      });
    }

    // Apply include/exclude filter rules
    indices = FilterEngine.applyFilters(indices, StateManager.rows, StateManager.filterRules);

    // Apply sort order
    if (StateManager.sortOrder === 'desc') {
      indices = [...indices].reverse();
    }

    StateManager.setFilteredRows(indices);
  }
}

customElements.define('search-bar', SearchBar);
