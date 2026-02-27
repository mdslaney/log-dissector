import { EventBus } from '../services/event-bus.js';
import { StateManager } from '../services/state-manager.js';
import { WatchEngine, nextWatchColor } from '../services/watch-engine.js';
import { Persistence } from '../services/persistence.js';
import { uid } from '../utils/dom-utils.js';
import { escapeHtml } from '../utils/dom-utils.js';

const template = document.createElement('template');
template.innerHTML = `
<style>
  :host {
    display: none;
    width: 280px;
    flex-shrink: 0;
    border-left: 1px solid var(--color-border);
    background: var(--color-surface);
    flex-direction: column;
    overflow: hidden;
  }
  :host(.open) {
    display: flex;
  }
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 12px;
    border-bottom: 1px solid var(--color-border);
    flex-shrink: 0;
  }
  .header h3 {
    font-size: 12px;
    font-weight: 600;
    color: var(--color-text);
    margin: 0;
  }
  .close-btn {
    background: none;
    border: none;
    cursor: pointer;
    color: var(--color-text-muted);
    font-size: 14px;
    padding: 2px 4px;
  }
  .close-btn:hover {
    color: var(--color-text);
  }
  .add-form {
    padding: 10px 12px;
    border-bottom: 1px solid var(--color-border-light);
    display: flex;
    flex-direction: column;
    gap: 6px;
    flex-shrink: 0;
  }
  .add-form label {
    font-size: 10px;
    color: var(--color-text-muted);
    text-transform: uppercase;
    font-weight: 600;
  }
  .add-form select, .add-form input {
    width: 100%;
    padding: 5px 8px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: var(--color-surface-alt);
    color: var(--color-text);
    font-size: 12px;
    box-sizing: border-box;
  }
  .add-form select:focus, .add-form input:focus {
    border-color: var(--color-accent);
    outline: none;
  }
  .add-form .autocomplete-wrapper {
    position: relative;
  }
  .suggestions {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    max-height: 150px;
    overflow-y: auto;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-top: none;
    border-radius: 0 0 var(--radius-sm) var(--radius-sm);
    box-shadow: var(--shadow);
    z-index: 10;
    display: none;
  }
  .suggestions.open {
    display: block;
  }
  .suggestion {
    padding: 4px 8px;
    font-size: 11px;
    font-family: var(--font-mono);
    cursor: pointer;
    color: var(--color-text);
  }
  .suggestion:hover {
    background: var(--color-row-hover);
  }
  .add-btn-row {
    display: flex;
    justify-content: flex-end;
  }
  .add-btn {
    padding: 5px 14px;
    background: var(--color-accent);
    color: #fff;
    border: none;
    border-radius: var(--radius-sm);
    font-size: 11px;
    cursor: pointer;
  }
  .add-btn:hover {
    background: var(--color-accent-hover);
  }
  .watch-list {
    flex: 1;
    overflow-y: auto;
    padding: 8px 0;
  }
  .watch-item {
    border-bottom: 1px solid var(--color-border-light);
    padding: 8px 12px;
  }
  .watch-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 6px;
  }
  .watch-swatch {
    width: 12px;
    height: 12px;
    border-radius: 3px;
    border: 1px solid var(--color-border);
    flex-shrink: 0;
    cursor: pointer;
    margin-right: 6px;
  }
  .watch-swatch-input {
    position: absolute;
    opacity: 0;
    width: 0;
    height: 0;
    pointer-events: none;
  }
  .watch-label {
    font-size: 11px;
    font-family: var(--font-mono);
    font-weight: 600;
    color: var(--color-accent);
  }
  .watch-column {
    font-size: 10px;
    color: var(--color-text-muted);
  }
  .remove-btn {
    background: none;
    border: none;
    cursor: pointer;
    color: var(--color-text-muted);
    font-size: 12px;
    padding: 0 2px;
  }
  .remove-btn:hover {
    color: var(--color-danger);
  }
  .current-value {
    font-size: 11px;
    padding: 3px 6px;
    background: var(--color-surface-alt);
    border-radius: var(--radius-sm);
    font-family: var(--font-mono);
    margin-bottom: 6px;
    color: var(--color-text);
    word-break: break-all;
  }
  .change-log {
    max-height: 150px;
    overflow-y: auto;
    font-size: 11px;
  }
  .change-entry {
    display: flex;
    gap: 6px;
    padding: 2px 0;
    align-items: baseline;
    border-bottom: 1px solid var(--color-border-light);
  }
  .change-row {
    color: var(--color-accent);
    cursor: pointer;
    flex-shrink: 0;
    font-family: var(--font-mono);
    font-size: 10px;
  }
  .change-row:hover {
    text-decoration: underline;
  }
  .change-value {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--color-text);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .empty-state {
    padding: 20px 12px;
    text-align: center;
    color: var(--color-text-muted);
    font-size: 12px;
  }
  .filter-input {
    width: 100%;
    padding: 3px 6px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: var(--color-surface);
    color: var(--color-text);
    font-size: 11px;
    box-sizing: border-box;
    margin-bottom: 4px;
  }
</style>
<div class="header">
  <h3>Watch Variables</h3>
  <button class="close-btn" title="Close">✕</button>
</div>
<div class="add-form">
  <label>Column</label>
  <input type="text" class="filter-input" placeholder="Filter columns..." id="col-filter">
  <select id="column-select">
    <option value="">Select column...</option>
  </select>
  <label>Key Path</label>
  <div class="autocomplete-wrapper">
    <input type="text" id="key-input" placeholder="e.g. interaction_id">
    <div class="suggestions" id="suggestions"></div>
  </div>
  <div class="add-btn-row">
    <input type="color" id="color-input" value="#00bcd4" style="width:28px;height:26px;border:1px solid var(--color-border);border-radius:var(--radius-sm);padding:1px;cursor:pointer;background:var(--color-surface);">
    <button class="add-btn" id="add-watch">Add Watch</button>
  </div>
</div>
<div class="watch-list"></div>
`;

class WatchPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
    this._discoveredKeys = [];
  }

  connectedCallback() {
    this._columnSelect = this.shadowRoot.getElementById('column-select');
    this._colFilter = this.shadowRoot.getElementById('col-filter');
    this._keyInput = this.shadowRoot.getElementById('key-input');
    this._colorInput = this.shadowRoot.getElementById('color-input');
    this._suggestions = this.shadowRoot.getElementById('suggestions');
    this._watchList = this.shadowRoot.querySelector('.watch-list');

    this.shadowRoot.querySelector('.close-btn').addEventListener('click', () => {
      EventBus.emit('toggle-watch-panel');
    });

    this._colFilter.addEventListener('input', () => this._buildColumnOptions());

    this._columnSelect.addEventListener('change', () => {
      const col = this._columnSelect.value;
      if (col) {
        this._discoveredKeys = WatchEngine.discoverKeysForColumn(col);
      } else {
        this._discoveredKeys = [];
      }
    });

    this._keyInput.addEventListener('input', () => this._showSuggestions());
    this._keyInput.addEventListener('focus', () => this._showSuggestions());
    this._keyInput.addEventListener('blur', () => {
      setTimeout(() => { this._suggestions.classList.remove('open'); }, 150);
    });

    this.shadowRoot.getElementById('add-watch').addEventListener('click', () => this._addWatch());
    this._keyInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this._addWatch();
    });

    EventBus.on('file-loaded', () => { this._buildColumnOptions(); this._renderWatches(); });
    EventBus.on('toggle-watch-panel', () => this.classList.toggle('open'));
    EventBus.on('watch-timelines-updated', () => this._renderWatches());
    EventBus.on('watches-changed', () => this._renderWatches());
    EventBus.on('search-changed', () => this._renderWatches());
  }

  _buildColumnOptions() {
    const filter = (this._colFilter.value || '').toLowerCase();
    this._columnSelect.innerHTML = '<option value="">Select column...</option>';
    for (const h of StateManager.headers) {
      if (filter && !h.toLowerCase().includes(filter)) continue;
      const opt = document.createElement('option');
      opt.value = h;
      opt.textContent = h;
      this._columnSelect.appendChild(opt);
    }
  }

  _showSuggestions() {
    const query = this._keyInput.value.toLowerCase();
    const matches = this._discoveredKeys.filter(k => k.toLowerCase().includes(query)).slice(0, 30);

    if (matches.length === 0 || !this._keyInput.value) {
      this._suggestions.classList.remove('open');
      return;
    }

    this._suggestions.innerHTML = '';
    for (const key of matches) {
      const div = document.createElement('div');
      div.className = 'suggestion';
      div.textContent = key;
      div.addEventListener('mousedown', () => {
        this._keyInput.value = key;
        this._suggestions.classList.remove('open');
      });
      this._suggestions.appendChild(div);
    }
    this._suggestions.classList.add('open');
  }

  _addWatch() {
    const column = this._columnSelect.value;
    const keyPath = this._keyInput.value.trim();
    if (!column || !keyPath) return;

    const color = this._colorInput.value || nextWatchColor();

    StateManager.addWatchConfig({
      id: uid(),
      column,
      keyPath,
      color,
      label: `${column} → ${keyPath}`
    });
    Persistence.saveWatches(StateManager.watchConfigs);

    this._keyInput.value = '';
    // Advance color to next in palette for convenience
    this._colorInput.value = nextWatchColor();
  }

  _renderWatches() {
    const configs = StateManager.watchConfigs;
    if (configs.length === 0) {
      this._watchList.innerHTML = '<div class="empty-state">Add a JSON key to track its value across log entries</div>';
      return;
    }

    this._watchList.innerHTML = '';

    for (const config of configs) {
      const timeline = WatchEngine.timelines.get(config.id);
      const item = document.createElement('div');
      item.className = 'watch-item';

      // Header
      const header = document.createElement('div');
      header.className = 'watch-header';

      // Color swatch with hidden color input
      const swatchWrap = document.createElement('div');
      swatchWrap.style.position = 'relative';
      swatchWrap.style.display = 'inline-flex';
      swatchWrap.style.alignItems = 'center';

      const swatch = document.createElement('div');
      swatch.className = 'watch-swatch';
      swatch.style.background = config.color || '#00bcd4';
      swatch.title = 'Change color';

      const colorPicker = document.createElement('input');
      colorPicker.type = 'color';
      colorPicker.className = 'watch-swatch-input';
      colorPicker.value = config.color || '#00bcd4';
      colorPicker.addEventListener('input', () => {
        const newColor = colorPicker.value;
        swatch.style.background = newColor;
        StateManager.updateWatchConfig(config.id, { color: newColor });
        Persistence.saveWatches(StateManager.watchConfigs);
      });
      swatch.addEventListener('click', (e) => {
        e.stopPropagation();
        colorPicker.click();
      });

      swatchWrap.appendChild(swatch);
      swatchWrap.appendChild(colorPicker);

      const labelWrap = document.createElement('div');
      labelWrap.innerHTML = `
          <div class="watch-label">${escapeHtml(config.keyPath)}</div>
          <div class="watch-column">${escapeHtml(config.column)}</div>
      `;
      header.appendChild(swatchWrap);
      header.appendChild(labelWrap);
      const removeBtn = document.createElement('button');
      removeBtn.className = 'remove-btn';
      removeBtn.textContent = '✕';
      removeBtn.title = 'Remove watch';
      removeBtn.addEventListener('click', () => {
        StateManager.removeWatchConfig(config.id);
        Persistence.saveWatches(StateManager.watchConfigs);
      });
      header.appendChild(removeBtn);
      item.appendChild(header);

      if (timeline && timeline.entries.length > 0) {
        const visibleSet = new Set(StateManager.filteredRowIndices);

        // Current value — last visible entry
        const visibleEntries = timeline.entries.filter(e => visibleSet.has(e.rowIndex));
        const lastEntry = visibleEntries.length > 0
          ? visibleEntries[visibleEntries.length - 1]
          : timeline.entries[timeline.entries.length - 1];
        const currentVal = document.createElement('div');
        currentVal.className = 'current-value';
        currentVal.textContent = String(lastEntry.value);
        currentVal.title = String(lastEntry.value);
        item.appendChild(currentVal);

        // Change log — only show entries where value changed AND row is visible
        const changes = timeline.entries.filter(e => e.changed && visibleSet.has(e.rowIndex));
        if (changes.length > 0) {
          const log = document.createElement('div');
          log.className = 'change-log';

          for (const entry of changes) {
            const div = document.createElement('div');
            div.className = 'change-entry';

            const rowLink = document.createElement('span');
            rowLink.className = 'change-row';
            rowLink.textContent = `#${entry.rowIndex + 1}`;
            rowLink.title = `Go to row ${entry.rowIndex + 1}`;
            rowLink.addEventListener('click', () => {
              EventBus.emit('scroll-to-row', entry.rowIndex);
            });

            const val = document.createElement('span');
            val.className = 'change-value';
            val.textContent = String(entry.value);
            val.title = String(entry.value);

            div.appendChild(rowLink);
            div.appendChild(val);
            log.appendChild(div);
          }

          item.appendChild(log);
        }
      } else {
        const empty = document.createElement('div');
        empty.className = 'empty-state';
        empty.style.padding = '8px 0';
        empty.textContent = 'No values found';
        item.appendChild(empty);
      }

      this._watchList.appendChild(item);
    }
  }
}

customElements.define('watch-panel', WatchPanel);
