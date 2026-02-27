import { EventBus } from '../services/event-bus.js';
import { StateManager } from '../services/state-manager.js';
import { NoteStore } from '../services/note-store.js';
import { Persistence } from '../services/persistence.js';
import { HighlightEngine } from '../services/highlight-engine.js';
import { nextWatchColor } from '../services/watch-engine.js';
import { extractAllJSON, classifyJSON, parseKeyValueMap } from '../utils/json-utils.js';
import { escapeHtml } from '../utils/dom-utils.js';

const template = document.createElement('template');
template.innerHTML = `
<style>
  :host {
    display: none;
  }
  :host(.open) {
    display: block;
  }
  .backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.45);
    z-index: 1000;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .dialog {
    background: var(--color-surface);
    border-radius: var(--radius);
    box-shadow: var(--shadow-lg);
    max-width: 85vw;
    max-height: 85vh;
    width: 800px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 16px;
    border-bottom: 1px solid var(--color-border);
    flex-shrink: 0;
  }
  .header-info {
    font-size: 12px;
    color: var(--color-text-secondary);
    font-family: var(--font-mono);
  }
  .header-info span {
    color: var(--color-accent);
    font-weight: 600;
  }
  .close-btn {
    background: none;
    border: none;
    font-size: 18px;
    cursor: pointer;
    color: var(--color-text-muted);
    padding: 4px 8px;
    border-radius: var(--radius-sm);
    transition: background 0.1s;
  }
  .close-btn:hover {
    background: var(--color-surface-alt);
    color: var(--color-text);
  }
  .header-right {
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .nav-btn {
    background: none;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    cursor: pointer;
    color: var(--color-text-muted);
    font-size: 14px;
    padding: 3px 8px;
    transition: all 0.15s;
    display: inline-flex;
    align-items: center;
  }
  .nav-btn:hover:not(:disabled) {
    background: var(--color-surface-alt);
    border-color: var(--color-accent);
    color: var(--color-text);
  }
  .nav-btn:disabled {
    opacity: 0.3;
    cursor: default;
  }
  .content {
    flex: 1;
    overflow-y: auto;
    padding: 16px;
    font-family: var(--font-mono);
    font-size: 12px;
    line-height: 1.6;
    color: var(--color-text);
    word-break: break-word;
  }
  .text-segment {
    white-space: pre-wrap;
    margin: 8px 0;
    padding: 4px 0;
    line-height: 1.6;
  }
  .json-table-wrapper {
    margin: 8px 0;
    border-radius: var(--radius-sm);
    overflow: hidden;
    border: 1px solid var(--color-border-light);
  }
  .json-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12px;
    font-family: var(--font-mono);
  }
  .json-table th {
    padding: 6px 10px;
    text-align: left;
    font-weight: 600;
    font-size: 11px;
    color: var(--color-text-secondary);
    background: var(--color-header-bg);
    border-bottom: 1px solid var(--color-border);
  }
  .json-table td {
    padding: 5px 10px;
    border-bottom: 1px solid var(--color-border-light);
    vertical-align: top;
  }
  .json-table tr:nth-child(even) td {
    background: var(--table-row-alt);
  }
  .json-table .key-cell {
    color: var(--json-key);
    font-weight: 500;
    white-space: nowrap;
    width: 30%;
    position: relative;
  }
  .json-table .val-cell {
    word-break: break-all;
  }

  .watch-btn {
    display: none;
    background: none;
    border: none;
    cursor: pointer;
    font-size: 13px;
    padding: 0 2px;
    margin-left: 6px;
    opacity: 0.4;
    vertical-align: middle;
    transition: opacity 0.15s;
  }
  .json-table tr:hover .watch-btn {
    display: inline;
  }
  .watch-btn:hover {
    opacity: 1;
  }

  .view-toggle {
    display: flex;
    gap: 0;
    margin-left: 12px;
  }
  .view-toggle button {
    padding: 3px 10px;
    font-size: 11px;
    border: 1px solid var(--color-border);
    background: var(--color-surface-alt);
    color: var(--color-text-secondary);
    cursor: pointer;
    transition: all 0.15s;
  }
  .view-toggle button:first-child {
    border-radius: var(--radius-sm) 0 0 var(--radius-sm);
    border-right: none;
  }
  .view-toggle button:last-child {
    border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
  }
  .view-toggle button.active {
    background: var(--color-accent);
    color: #fff;
    border-color: var(--color-accent);
    font-weight: 600;
  }

  .json-view-wrapper {
    position: relative;
  }
  .json-view-wrapper pre {
    white-space: pre-wrap;
    word-break: break-word;
    margin: 0;
    padding: 12px;
    background: var(--color-surface-alt);
    border-radius: var(--radius-sm);
    border: 1px solid var(--color-border-light);
    font-size: 12px;
    line-height: 1.5;
  }
  .copy-btn {
    position: absolute;
    top: 6px;
    right: 6px;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    cursor: pointer;
    font-size: 12px;
    padding: 3px 8px;
    color: var(--color-text-secondary);
    transition: all 0.15s;
    z-index: 1;
  }
  .copy-btn:hover {
    border-color: var(--color-accent);
    color: var(--color-accent);
  }

  .json-key-hl { color: var(--json-key); }
  .json-str-hl { color: var(--json-string, #22863a); }
  .json-num-hl { color: var(--json-number, #005cc5); }
  .json-bool-hl { color: var(--json-bool, #d73a49); }
  .json-null-hl { color: var(--json-null, #6a737d); }

  mark {
    border-radius: 2px;
    padding: 0 1px;
    color: inherit;
  }

  .note-section {
    border-top: 1px solid var(--color-border);
    padding: 12px 16px;
    flex-shrink: 0;
  }
  .note-section label {
    display: block;
    font-size: 11px;
    color: var(--color-text-secondary);
    margin-bottom: 4px;
    font-weight: 600;
  }
  .note-section textarea {
    width: 100%;
    min-height: 60px;
    padding: 8px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: var(--color-surface-alt);
    color: var(--color-text);
    font-family: var(--font-sans);
    font-size: 12px;
    resize: vertical;
    outline: none;
  }
  .note-section textarea:focus {
    border-color: var(--color-accent);
  }
  .note-actions {
    display: flex;
    gap: 8px;
    margin-top: 6px;
  }
  .note-actions button {
    padding: 4px 12px;
    font-size: 11px;
    border-radius: var(--radius-sm);
    border: 1px solid var(--color-border);
    cursor: pointer;
    background: var(--color-surface-alt);
    color: var(--color-text);
  }
  .note-actions button.save {
    background: var(--color-accent);
    color: #fff;
    border-color: var(--color-accent);
  }
  .note-actions button.delete {
    color: var(--color-danger);
    border-color: var(--color-danger);
  }
</style>
<div class="backdrop">
  <div class="dialog">
    <div class="header">
      <div class="header-info">
        Row <span class="row-num"></span> &mdash; <span class="col-name"></span>
        <div class="view-toggle">
          <button class="vt-table active" title="Table View">Table</button>
          <button class="vt-json" title="JSON View">JSON</button>
        </div>
      </div>
      <div class="header-right">
        <button class="nav-btn" id="nav-left" title="Previous column (←)">◀</button>
        <button class="nav-btn" id="nav-prev" title="Previous row (↑)">▲</button>
        <button class="nav-btn" id="nav-next" title="Next row (↓)">▼</button>
        <button class="nav-btn" id="nav-right" title="Next column (→)">▶</button>
        <button class="close-btn" title="Close">✕</button>
      </div>
    </div>
    <div class="content"></div>
    <div class="note-section">
      <label>Note</label>
      <textarea placeholder="Add a note for this cell..."></textarea>
      <div class="note-actions">
        <button class="save">Save Note</button>
        <button class="delete">Delete Note</button>
      </div>
    </div>
  </div>
</div>
`;

class CellDialog extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
    this._rowIndex = null;
    this._column = null;
    this._currentValue = '';
    this._viewMode = 'table'; // 'table' | 'json'
  }

  connectedCallback() {
    this._backdrop = this.shadowRoot.querySelector('.backdrop');
    this._content = this.shadowRoot.querySelector('.content');
    this._rowNumEl = this.shadowRoot.querySelector('.row-num');
    this._colNameEl = this.shadowRoot.querySelector('.col-name');
    this._textarea = this.shadowRoot.querySelector('textarea');
    this._closeBtn = this.shadowRoot.querySelector('.close-btn');
    this._navPrev = this.shadowRoot.getElementById('nav-prev');
    this._navNext = this.shadowRoot.getElementById('nav-next');
    this._navLeft = this.shadowRoot.getElementById('nav-left');
    this._navRight = this.shadowRoot.getElementById('nav-right');
    this._vtTable = this.shadowRoot.querySelector('.vt-table');
    this._vtJson = this.shadowRoot.querySelector('.vt-json');

    this._closeBtn.addEventListener('click', () => this.close());
    this._navPrev.addEventListener('click', () => this._navigateRow(-1));
    this._navNext.addEventListener('click', () => this._navigateRow(1));
    this._navLeft.addEventListener('click', () => this._navigateCol(-1));
    this._navRight.addEventListener('click', () => this._navigateCol(1));
    this._backdrop.addEventListener('click', (e) => {
      if (e.target === this._backdrop) this.close();
    });

    this._vtTable.addEventListener('click', () => {
      if (this._viewMode !== 'table') {
        this._viewMode = 'table';
        this._vtTable.classList.add('active');
        this._vtJson.classList.remove('active');
        this._renderContent(this._currentValue);
      }
    });

    this._vtJson.addEventListener('click', () => {
      if (this._viewMode !== 'json') {
        this._viewMode = 'json';
        this._vtJson.classList.add('active');
        this._vtTable.classList.remove('active');
        this._renderContent(this._currentValue);
      }
    });

    this.shadowRoot.querySelector('.save').addEventListener('click', () => {
      if (this._rowIndex !== null) {
        NoteStore.setNote(this._rowIndex, this._column, this._textarea.value);
      }
    });

    this.shadowRoot.querySelector('.delete').addEventListener('click', () => {
      if (this._rowIndex !== null) {
        NoteStore.deleteNote(this._rowIndex, this._column);
        this._textarea.value = '';
      }
    });

    document.addEventListener('keydown', (e) => {
      if (!this.classList.contains('open')) return;
      if (e.key === 'Escape') {
        this.close();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        this._navigateRow(-1);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        this._navigateRow(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this._navigateCol(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        this._navigateCol(1);
      }
    });

    EventBus.on('cell-click', (data) => this.open(data));
  }

  open({ rowIndex, column, value }) {
    this._rowIndex = rowIndex;
    this._column = column;
    this._currentValue = value || '';
    this._rowNumEl.textContent = rowIndex + 1;
    this._colNameEl.textContent = column;

    // Reset to table view
    this._viewMode = 'table';
    this._vtTable.classList.add('active');
    this._vtJson.classList.remove('active');

    // Render content with mixed text/JSON detection
    this._renderContent(this._currentValue);

    // Load note
    const note = NoteStore.getNote(rowIndex, column);
    this._textarea.value = note || '';

    this.classList.add('open');

    // Highlight the row in the table and update nav button states
    EventBus.emit('scroll-to-row', rowIndex);
    this._updateNavButtons();
  }

  _navigateRow(direction) {
    if (this._rowIndex === null || !this._column) return;
    const indices = StateManager.filteredRowIndices;
    const currentPos = indices.indexOf(this._rowIndex);
    if (currentPos < 0) return;
    const newPos = currentPos + direction;
    if (newPos < 0 || newPos >= indices.length) return;
    const newRowIndex = indices[newPos];
    const row = StateManager.rows[newRowIndex];
    const value = row ? (row[this._column] || '') : '';
    this.open({ rowIndex: newRowIndex, column: this._column, value });
  }

  _navigateCol(direction) {
    if (this._rowIndex === null || !this._column) return;
    const cols = StateManager.visibleColumns;
    const currentIdx = cols.indexOf(this._column);
    if (currentIdx < 0) return;
    const newIdx = currentIdx + direction;
    if (newIdx < 0 || newIdx >= cols.length) return;
    const newCol = cols[newIdx];
    const row = StateManager.rows[this._rowIndex];
    const value = row ? (row[newCol] || '') : '';
    this.open({ rowIndex: this._rowIndex, column: newCol, value });
  }

  _updateNavButtons() {
    const indices = StateManager.filteredRowIndices;
    const currentPos = indices.indexOf(this._rowIndex);
    this._navPrev.disabled = currentPos <= 0;
    this._navNext.disabled = currentPos < 0 || currentPos >= indices.length - 1;

    const cols = StateManager.visibleColumns;
    const colIdx = cols.indexOf(this._column);
    this._navLeft.disabled = colIdx <= 0;
    this._navRight.disabled = colIdx < 0 || colIdx >= cols.length - 1;
  }

  close() {
    this.classList.remove('open');
    this._rowIndex = null;
    this._column = null;
  }

  _renderContent(value) {
    if (!value) {
      this._content.innerHTML = '<div class="text-segment" style="color:var(--color-text-muted)">(empty)</div>';
      return;
    }

    const segments = extractAllJSON(value);
    const rules = StateManager.highlightRules;

    // Determine toggle label based on content types
    const hasJson = segments.some(s => s.type === 'json');
    const hasMap = segments.some(s => s.type === 'map');
    if (hasMap && !hasJson) {
      this._vtJson.textContent = 'Map';
    } else if (hasMap && hasJson) {
      this._vtJson.textContent = 'Raw';
    } else {
      this._vtJson.textContent = 'JSON';
    }

    if (this._viewMode === 'json') {
      this._renderRawView(value, segments);
      return;
    }

    // Table view
    let html = '';
    for (const seg of segments) {
      if (seg.type === 'text') {
        let textHtml;
        if (rules.length > 0) {
          const highlights = HighlightEngine.getHighlights(seg.content, rules);
          textHtml = highlights.length > 0
            ? HighlightEngine.applyHighlights(seg.content, highlights)
            : escapeHtml(seg.content);
        } else {
          textHtml = escapeHtml(seg.content);
        }
        html += `<div class="text-segment">${textHtml}</div>`;
      } else if (seg.type === 'json' && seg.parsed) {
        const classification = classifyJSON(seg.parsed);
        if (classification === 'flat-object') {
          html += this._renderFlatJsonTable(seg.parsed);
        } else if (classification === 'nested-object') {
          html += this._renderNestedJson(seg.parsed);
        } else if (classification === 'array') {
          html += this._renderNestedJson(seg.parsed);
        } else {
          html += `<div class="text-segment">${escapeHtml(seg.content)}</div>`;
        }
      } else if (seg.type === 'map' && seg.parsed) {
        // Render map as flat key-value table (same as flat JSON)
        html += this._renderFlatJsonTable(seg.parsed);
      }
    }

    this._content.innerHTML = html;
    this._wireUpInteractions();
  }

  _renderRawView(value, segments) {
    let html = '';
    for (const seg of segments) {
      if (seg.type === 'text') {
        html += `<div class="text-segment">${escapeHtml(seg.content)}</div>`;
      } else if (seg.type === 'json' && seg.parsed) {
        const pretty = JSON.stringify(seg.parsed, null, 2);
        const highlighted = this._syntaxHighlightJson(pretty);
        html += `<div class="json-view-wrapper">`;
        html += `<button class="copy-btn" data-raw="${escapeHtml(pretty)}" title="Copy JSON">📋 Copy</button>`;
        html += `<pre>${highlighted}</pre>`;
        html += `</div>`;
      } else if (seg.type === 'map') {
        // Show the original map text with key highlighting
        const highlighted = this._syntaxHighlightMap(seg.content);
        html += `<div class="json-view-wrapper">`;
        html += `<button class="copy-btn" data-raw="${escapeHtml(seg.content)}" title="Copy Map">📋 Copy</button>`;
        html += `<pre>${highlighted}</pre>`;
        html += `</div>`;
      }
    }
    this._content.innerHTML = html;

    // Wire copy buttons
    this._content.querySelectorAll('.copy-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const raw = btn.getAttribute('data-raw');
        navigator.clipboard.writeText(raw).then(() => {
          btn.textContent = '✓ Copied';
          setTimeout(() => { btn.textContent = '📋 Copy'; }, 1500);
        });
      });
    });
  }

  _syntaxHighlightJson(json) {
    return escapeHtml(json)
      .replace(/"([^"]+)"(?=\s*:)/g, '<span class="json-key-hl">"$1"</span>')
      .replace(/:\s*"([^"]*?)"/g, (m, val) => `: <span class="json-str-hl">"${val}"</span>`)
      .replace(/:\s*(\d+(?:\.\d+)?)/g, ': <span class="json-num-hl">$1</span>')
      .replace(/:\s*(true|false)/g, ': <span class="json-bool-hl">$1</span>')
      .replace(/:\s*(null)/g, ': <span class="json-null-hl">$1</span>');
  }

  _syntaxHighlightMap(text) {
    // Highlight Key=Value patterns in map format
    return escapeHtml(text)
      .replace(/([A-Za-z][A-Za-z0-9_.-]*)(?==)/g, '<span class="json-key-hl">$1</span>');
  }

  _wireUpInteractions() {
    // Set up collapsible tree toggles
    this._content.querySelectorAll('.tree-toggle').forEach(toggle => {
      toggle.addEventListener('click', () => {
        const children = toggle.nextElementSibling;
        if (children) {
          const collapsed = children.style.display === 'none';
          children.style.display = collapsed ? 'block' : 'none';
          toggle.textContent = toggle.textContent.replace(collapsed ? '▶' : '▼', collapsed ? '▼' : '▶');
        }
      });
    });

    // Wire watch eye buttons
    this._content.querySelectorAll('.watch-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const keyPath = btn.getAttribute('data-key-path');
        const id = `w_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        const color = nextWatchColor();
        StateManager.addWatchConfig({
          id,
          column: this._column,
          keyPath,
          color,
          label: `${this._column} → ${keyPath}`
        });
        Persistence.saveWatches(StateManager.watchConfigs);
        btn.textContent = '✓';
        btn.style.opacity = '1';
        btn.style.display = 'inline';
        setTimeout(() => {
          btn.textContent = '👁';
          btn.style.opacity = '';
          btn.style.display = '';
        }, 1200);
      });
    });
  }

  _renderFlatJsonTable(obj, parentPath = '') {
    const rules = StateManager.highlightRules;
    let html = '<div class="json-table-wrapper"><table class="json-table">';
    html += '<thead><tr><th>Key</th><th>Value</th></tr></thead><tbody>';
    for (const [key, val] of Object.entries(obj)) {
      const keyPath = parentPath ? `${parentPath}.${key}` : key;
      let valStr = val === null ? 'null' : String(val);
      let valHtml;
      if (rules.length > 0) {
        const highlights = HighlightEngine.getHighlights(valStr, rules);
        valHtml = highlights.length > 0
          ? HighlightEngine.applyHighlights(valStr, highlights)
          : escapeHtml(valStr);
      } else {
        valHtml = escapeHtml(valStr);
      }
      html += `<tr><td class="key-cell">${escapeHtml(key)}<button class="watch-btn" data-key-path="${escapeHtml(keyPath)}" title="Watch ${escapeHtml(keyPath)}">👁</button></td><td class="val-cell">${valHtml}</td></tr>`;
    }
    html += '</tbody></table></div>';
    return html;
  }

  _renderNestedJson(obj, depth = 0, parentPath = '') {
    if (typeof obj !== 'object' || obj === null) {
      return `<span class="json-${typeof obj === 'number' ? 'number' : typeof obj === 'boolean' ? 'bool' : obj === null ? 'null' : 'string'}">${escapeHtml(String(obj))}</span>`;
    }

    const entries = Array.isArray(obj) ? obj.map((v, i) => [i, v]) : Object.entries(obj);
    const isCollapsed = depth > 0;

    let html = '<div class="json-table-wrapper"><table class="json-table">';
    html += '<thead><tr><th>Key</th><th>Value</th></tr></thead><tbody>';

    for (const [key, val] of entries) {
      const keyPath = parentPath ? `${parentPath}.${key}` : String(key);
      if (val && typeof val === 'object') {
        html += `<tr><td class="key-cell">${escapeHtml(String(key))}<button class="watch-btn" data-key-path="${escapeHtml(keyPath)}" title="Watch ${escapeHtml(keyPath)}">👁</button></td><td class="val-cell">`;
        html += `<span class="tree-toggle" style="cursor:pointer;color:var(--color-accent);user-select:none">${isCollapsed ? '▶' : '▼'} {${Object.keys(val).length}}</span>`;
        html += `<div style="display:${isCollapsed ? 'none' : 'block'};margin-top:4px">`;
        html += this._renderNestedJson(val, depth + 1, keyPath);
        html += '</div></td></tr>';
      } else {
        const valStr = val === null ? 'null' : String(val);
        html += `<tr><td class="key-cell">${escapeHtml(String(key))}<button class="watch-btn" data-key-path="${escapeHtml(keyPath)}" title="Watch ${escapeHtml(keyPath)}">👁</button></td><td class="val-cell">${escapeHtml(valStr)}</td></tr>`;
      }
    }

    html += '</tbody></table></div>';
    return html;
  }
}

customElements.define('cell-dialog', CellDialog);
