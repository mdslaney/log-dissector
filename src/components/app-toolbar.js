import { EventBus } from '../services/event-bus.js';
import { StateManager } from '../services/state-manager.js';
import { Persistence } from '../services/persistence.js';
import { NoteStore } from '../services/note-store.js';

const template = document.createElement('template');
template.innerHTML = `
<style>
  :host {
    display: block;
    height: var(--toolbar-height);
    flex-shrink: 0;
  }
  .toolbar {
    display: flex;
    align-items: center;
    gap: 8px;
    height: 100%;
    padding: 0 12px;
    background: var(--color-surface);
    border-bottom: 1px solid var(--color-border);
    overflow: visible;
  }
  .separator {
    width: 1px;
    height: 24px;
    background: var(--color-border-light);
    flex-shrink: 0;
  }
  .spacer { flex: 1; }
  .file-name {
    font-size: 12px;
    color: var(--color-text-secondary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 200px;
    font-family: var(--font-mono);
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
  .btn.danger:hover {
    border-color: var(--color-danger);
    color: var(--color-danger);
  }
  .btn.active {
    background: var(--color-accent);
    color: #fff;
    border-color: var(--color-accent);
  }
  .row-count {
    font-size: 11px;
    color: var(--color-text-muted);
    white-space: nowrap;
  }
</style>
<div class="toolbar">
  <span class="file-name"></span>
  <div class="separator"></div>
  <search-bar></search-bar>
  <span class="row-count"></span>
  <div class="separator"></div>
  <column-selector></column-selector>
  <filter-manager></filter-manager>
  <highlight-manager></highlight-manager>
  <button class="btn" id="toggle-hl-only" title="Show Only Highlighted Rows">🔦 Highlighted Only</button>
  <button class="btn" id="toggle-watches" title="Toggle Watch Panel">👁 Watches</button>
  <button class="btn" id="toggle-ladder" title="Toggle Ladder Panel">🪜 Ladder</button>
  <button class="btn" id="toggle-bookmarks" title="Toggle Bookmarks Panel">🔖 Bookmarks</button>
  <div class="spacer"></div>
  <button class="btn" id="export-btn" title="Export Config">⬇ Export</button>
  <button class="btn" id="import-btn" title="Import Config">⬆ Import</button>
  <button class="btn" id="new-file-btn" title="Open New File">📂 New File</button>
  <button class="btn danger" id="clear-btn" title="Clear All Data">🗑 Clear</button>
  <div class="separator"></div>
  <theme-toggle></theme-toggle>
</div>
`;

class AppToolbar extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
  }

  connectedCallback() {
    this._fileName = this.shadowRoot.querySelector('.file-name');
    this._rowCount = this.shadowRoot.querySelector('.row-count');
    this._importInput = document.createElement('input');
    this._importInput.type = 'file';
    this._importInput.accept = '.logview.json';
    this._importInput.style.display = 'none';
    this.shadowRoot.appendChild(this._importInput);

    this.shadowRoot.getElementById('export-btn').addEventListener('click', () => {
      Persistence.exportConfig(StateManager, NoteStore);
    });

    this._importInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (file) {
        const text = await file.text();
        try {
          const config = JSON.parse(text);
          Persistence.importConfig(config, StateManager, NoteStore);
        } catch (err) { console.error('Invalid config:', err); }
      }
      this._importInput.value = '';
    });

    this.shadowRoot.getElementById('import-btn').addEventListener('click', () => {
      this._importInput.click();
    });

    this.shadowRoot.getElementById('new-file-btn').addEventListener('click', async () => {
      const dialog = this._getConfirmDialog();
      if (dialog && StateManager.rows.length > 0) {
        const result = await dialog.show(
          'Open New File',
          'Download current session config before loading a new file?',
          ['Download & Continue', 'Continue', 'Cancel']
        );
        if (result === 'Cancel') return;
        if (result === 'Download & Continue') {
          Persistence.exportConfig(StateManager, NoteStore);
        }
      }
      NoteStore.clear();
      StateManager.reset();
      Persistence.clearAll();
      EventBus.emit('show-dropzone');
    });

    this.shadowRoot.getElementById('clear-btn').addEventListener('click', async () => {
      const dialog = this._getConfirmDialog();
      if (dialog) {
        const result = await dialog.show(
          'Clear All Data',
          'Download session config before clearing everything?',
          ['Download & Clear', 'Clear Without Saving', 'Cancel']
        );
        if (result === 'Cancel') return;
        if (result === 'Download & Clear') {
          Persistence.exportConfig(StateManager, NoteStore);
        }
      }
      NoteStore.clear();
      StateManager.reset();
      Persistence.clearAll();
      EventBus.emit('show-dropzone');
    });

    this.shadowRoot.getElementById('toggle-watches').addEventListener('click', () => {
      EventBus.emit('toggle-watch-panel');
    });

    this.shadowRoot.getElementById('toggle-ladder').addEventListener('click', () => {
      EventBus.emit('toggle-ladder-panel');
    });

    this.shadowRoot.getElementById('toggle-bookmarks').addEventListener('click', () => {
      EventBus.emit('toggle-bookmark-panel');
    });

    this._hlOnlyBtn = this.shadowRoot.getElementById('toggle-hl-only');
    this._hlOnlyBtn.addEventListener('click', () => {
      StateManager.setHighlightOnlyMode(!StateManager.highlightOnlyMode);
    });

    EventBus.on('filter-mode-changed', () => {
      this._hlOnlyBtn.classList.toggle('active', StateManager.highlightOnlyMode);
    });

    EventBus.on('file-loaded', (d) => this._onFileLoaded(d));
    EventBus.on('search-changed', (indices) => this._updateRowCount(indices));
  }

  _onFileLoaded(data) {
    this._fileName.textContent = data.fileName || '';
    this._fileName.title = data.fileName || '';
    this._updateRowCount(StateManager.filteredRowIndices);
  }

  _updateRowCount(indices) {
    const total = StateManager.rows.length;
    const filtered = indices ? indices.length : total;
    this._rowCount.textContent = filtered === total
      ? `${total} rows`
      : `${filtered} / ${total} rows`;
  }

  _getConfirmDialog() {
    return document.querySelector('app-shell')?.shadowRoot?.querySelector('confirm-dialog');
  }
}

customElements.define('app-toolbar', AppToolbar);
