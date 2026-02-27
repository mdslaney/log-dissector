import { EventBus } from '../services/event-bus.js';
import { StateManager } from '../services/state-manager.js';
import { HighlightEngine } from '../services/highlight-engine.js';
import { FilterEngine } from '../services/filter-engine.js';
import { WatchEngine } from '../services/watch-engine.js';
import { NoteStore } from '../services/note-store.js';
import { Persistence } from '../services/persistence.js';
import { detectJSON, highlightJSONSyntax } from '../utils/json-utils.js';
import { escapeHtml, uid } from '../utils/dom-utils.js';

const ROW_HEIGHT = 66;
const BUFFER = 20;
const MIN_COL_WIDTH = 60;
const MAX_COL_WIDTH = 600;

const template = document.createElement('template');
template.innerHTML = `
<style>
  :host {
    display: flex;
    flex-direction: column;
    flex: 1;
    overflow: hidden;
    position: relative;
  }
  .header-container {
    flex-shrink: 0;
    overflow: hidden;
    background: var(--color-header-bg);
    z-index: 10;
    border-bottom: 2px solid var(--color-border);
  }
  .header-container table {
    table-layout: fixed;
    border-collapse: collapse;
    width: max-content;
    min-width: 100%;
  }
  .scroll-container {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    position: relative;
  }
  .table-wrapper {
    position: relative;
    overflow: hidden;
  }
  table {
    table-layout: fixed;
    border-collapse: collapse;
    width: max-content;
    min-width: 100%;
  }
  colgroup col {
    /* widths set dynamically */
  }
  th {
    position: relative;
    padding: 6px 10px;
    font-size: 11px;
    font-weight: 600;
    text-align: left;
    color: var(--color-text-secondary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    user-select: none;
    font-family: var(--font-mono);
    cursor: grab;
  }
  th.dragging {
    opacity: 0.4;
  }
  th.drag-over {
    border-left: 2px solid var(--color-accent);
  }
  th .resize-handle {
    position: absolute;
    right: 0;
    top: 0;
    bottom: 0;
    width: 5px;
    cursor: col-resize;
    background: transparent;
    z-index: 1;
  }
  th .resize-handle:hover,
  th .resize-handle.active {
    background: var(--color-accent);
    opacity: 0.4;
  }
  .spacer {
    /* height set dynamically to create scrollbar */
  }
  .rows-container {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
  }
  tr.data-row {
    height: ${ROW_HEIGHT}px;
    cursor: pointer;
    transition: background 0.1s;
  }
  tr.data-row:hover {
    background: var(--color-row-hover) !important;
  }
  tr.data-row.selected {
    background: var(--color-row-selected, rgba(33,150,243,0.10)) !important;
    box-shadow: inset 3px 0 0 var(--color-accent);
  }
  tr.data-row.bookmarked {
    box-shadow: inset 4px 0 0 #ff9800;
  }
  tr.data-row.selected.bookmarked {
    box-shadow: inset 4px 0 0 #ff9800, inset 7px 0 0 var(--color-accent);
  }
  tr.data-row:nth-child(even) {
    background: var(--color-row-alt);
  }
  td {
    padding: 0;
    font-size: 12px;
    font-family: var(--font-mono);
    line-height: 1.45;
    height: ${ROW_HEIGHT}px;
    border-bottom: 1px solid var(--color-border-light);
    vertical-align: top;
    position: relative;
    overflow: hidden;
  }
  td .cell-wrap {
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
    padding: 4px 10px;
    word-break: break-all;
    max-height: ${ROW_HEIGHT - 8}px;
    box-sizing: border-box;
  }
  td .highlight-bar {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 3px;
    display: flex;
    gap: 0;
  }
  td .highlight-bar .hl-seg {
    flex: 1;
    min-width: 4px;
  }
  td .watch-dots {
    position: absolute;
    top: 3px;
    left: 3px;
    display: flex;
    gap: 3px;
    pointer-events: none;
  }
  td .watch-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    border: 1px solid rgba(0,0,0,0.2);
    flex-shrink: 0;
  }
  td .cell-exclude-btn {
    position: absolute;
    top: 2px;
    right: 2px;
    width: 16px;
    height: 16px;
    border: none;
    border-radius: 3px;
    background: var(--color-surface, #23272e);
    color: var(--color-text-muted, #888);
    font-size: 12px;
    line-height: 16px;
    text-align: center;
    padding: 0;
    cursor: pointer;
    opacity: 0;
    transition: opacity 0.15s, background 0.15s, color 0.15s;
    z-index: 2;
    pointer-events: none;
  }
  td:hover .cell-exclude-btn {
    opacity: 0.7;
    pointer-events: auto;
  }
  td .cell-exclude-btn:hover {
    opacity: 1;
    background: var(--color-danger, #e53935);
    color: #fff;
  }
  td.has-note .cell-exclude-btn {
    right: 12px;
  }
  td.has-note::after {
    content: '';
    position: absolute;
    top: 2px;
    right: 2px;
    width: 0;
    height: 0;
    border-left: 6px solid transparent;
    border-top: 6px solid var(--color-note-indicator);
  }
  td mark {
    border-radius: 2px;
    padding: 0 1px;
    color: inherit;
  }
  .json-key { color: var(--json-key); }
  .json-string { color: var(--json-string); }
  .json-number { color: var(--json-number); }
  .json-bool { color: var(--json-bool); }
  .json-null { color: var(--json-null); }
  .json-bracket { color: var(--json-bracket); }

  .row-num {
    padding: 4px 6px;
    font-size: 10px;
    color: var(--color-text-muted);
    text-align: right;
    width: 70px;
    min-width: 70px;
    border-bottom: 1px solid var(--color-border-light);
    vertical-align: top;
    font-family: var(--font-mono);
    position: relative;
  }
  .row-num .rel-time {
    display: block;
    font-size: 9px;
    color: var(--color-text-muted);
    opacity: 0.55;
    margin-top: 1px;
    white-space: nowrap;
  }
  .row-num .bookmark-btn {
    position: absolute;
    left: 2px;
    top: 50%;
    transform: translateY(-50%);
    width: 16px;
    height: 16px;
    padding: 0;
    border: none;
    background: none;
    cursor: pointer;
    opacity: 0;
    transition: opacity 0.12s;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .row-num .bookmark-btn svg {
    width: 14px;
    height: 14px;
  }
  tr.data-row:hover .row-num .bookmark-btn {
    opacity: 0.5;
  }
  tr.data-row:hover .row-num .bookmark-btn:hover {
    opacity: 1;
  }
  .row-num .bookmark-btn.active {
    opacity: 1;
  }
  th.row-num {
    cursor: pointer !important;
    user-select: none;
  }
  th.row-num:hover {
    color: var(--color-accent);
  }
  .sort-indicator {
    font-size: 9px;
    margin-left: 2px;
    opacity: 0.7;
  }

  .floating-hscroll {
    position: sticky;
    bottom: 0;
    height: 14px;
    overflow-x: auto;
    overflow-y: hidden;
    background: var(--color-surface-alt);
    border-top: 1px solid var(--color-border-light);
    z-index: 11;
    flex-shrink: 0;
  }
  .floating-hscroll.hidden {
    display: none;
  }
  .floating-hscroll-inner {
    height: 1px;
  }
  .empty-state {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    color: var(--color-text-muted);
    font-size: 14px;
  }
</style>
<div class="header-container">
  <table class="header-table">
    <colgroup class="header-colgroup"></colgroup>
    <thead><tr></tr></thead>
  </table>
</div>
<div class="scroll-container">
  <div class="table-wrapper">
    <div class="spacer"></div>
    <div class="rows-container">
      <table class="body-table">
        <colgroup class="body-colgroup"></colgroup>
        <tbody></tbody>
      </table>
    </div>
  </div>
</div>
<div class="floating-hscroll hidden">
  <div class="floating-hscroll-inner"></div>
</div>
`;

class LogTable extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
    this._columnWidths = {};
    this._resizing = false;
    this._lastRenderStart = -1;
    this._hscrollSyncing = false;
    this._firstTimestamp = null;
    this._rowTimestamps = null;
  }

  connectedCallback() {
    this._headerContainer = this.shadowRoot.querySelector('.header-container');
    this._headerColgroup = this.shadowRoot.querySelector('.header-colgroup');
    this._thead = this.shadowRoot.querySelector('thead tr');
    this._scrollContainer = this.shadowRoot.querySelector('.scroll-container');
    this._tableWrapper = this.shadowRoot.querySelector('.table-wrapper');
    this._spacer = this.shadowRoot.querySelector('.spacer');
    this._rowsContainer = this.shadowRoot.querySelector('.rows-container');
    this._bodyColgroup = this.shadowRoot.querySelector('.body-colgroup');
    this._tbody = this.shadowRoot.querySelector('tbody');
    this._hscroll = this.shadowRoot.querySelector('.floating-hscroll');
    this._hscrollInner = this.shadowRoot.querySelector('.floating-hscroll-inner');

    this._scrollContainer.addEventListener('scroll', () => this._onScroll());

    // Sync horizontal scroll between scroll container, header, and floating scrollbar
    this._scrollContainer.addEventListener('scroll', () => {
      if (this._hscrollSyncing) return;
      this._hscrollSyncing = true;
      this._hscroll.scrollLeft = this._scrollContainer.scrollLeft;
      this._hscrollSyncing = false;
    });
    this._hscroll.addEventListener('scroll', () => {
      if (this._hscrollSyncing) return;
      this._hscrollSyncing = true;
      // Sync the header and body via transform
      this._tableWrapper.style.transform = `translateX(-${this._hscroll.scrollLeft}px)`;
      this._headerContainer.scrollLeft = this._hscroll.scrollLeft;
      this._hscrollSyncing = false;
    });

    // Listen to events
    EventBus.on('file-loaded', () => { this._computeTimestamps(); this._onDataChanged(); });
    EventBus.on('columns-changed', () => this._onColumnsChanged());
    EventBus.on('search-changed', () => this._onDataChanged());
    EventBus.on('highlights-changed', () => { this._lastRenderStart = -1; this._renderVisibleRows(); });
    EventBus.on('notes-changed', () => { this._lastRenderStart = -1; this._renderVisibleRows(); });
    EventBus.on('bookmarks-changed', () => { this._lastRenderStart = -1; this._renderVisibleRows(); });
    EventBus.on('scroll-to-row', (rowIdx) => this._scrollToRow(rowIdx));
    EventBus.on('filter-mode-changed', () => this._onDataChanged());
    EventBus.on('sort-changed', () => { this._buildHeader(); });

    // Window resize
    window.addEventListener('resize', () => this._onResize());
  }

  _onDataChanged() {
    this._computeColumnWidths();
    this._buildHeader();
    this._updateLayout();
    this._lastRenderStart = -1;
    this._scrollContainer.scrollTop = 0;
    this._renderVisibleRows();
    EventBus.emit('table-scroll', { scrollTop: 0, clientHeight: this._scrollContainer.clientHeight, scrollHeight: this._scrollContainer.scrollHeight });
  }

  _onColumnsChanged() {
    this._computeColumnWidths();
    this._buildHeader();
    this._updateLayout();
    this._lastRenderStart = -1;
    this._renderVisibleRows();
  }

  _computeColumnWidths() {
    const cols = StateManager.visibleColumns;
    const rows = StateManager.rows;
    const stored = StateManager.columnWidths;
    const viewportWidth = this._scrollContainer?.clientWidth || 800;

    // Compute widths from content sampling
    const widths = {};
    const sampleSize = Math.min(200, rows.length);
    const step = Math.max(1, Math.floor(rows.length / sampleSize));

    for (const col of cols) {
      if (stored[col]) {
        widths[col] = stored[col];
        continue;
      }

      // Sample cell lengths
      const lengths = [];
      for (let i = 0; i < rows.length; i += step) {
        const val = rows[i][col];
        if (val) lengths.push(val.length);
      }
      lengths.sort((a, b) => a - b);

      // Use median length * char width
      const median = lengths.length > 0 ? lengths[Math.floor(lengths.length / 2)] : 10;
      let width = Math.round(median * 7.2);

      // Special column defaults
      if (col === '_time') width = Math.max(width, 190);

      width = Math.max(MIN_COL_WIDTH, Math.min(MAX_COL_WIDTH, width));
      widths[col] = width;
    }

    // Add row number column width
    const totalContentWidth = 70 + Object.values(widths).reduce((s, w) => s + w, 0);

    // If fits in viewport, scale proportionally
    if (totalContentWidth < viewportWidth && cols.length > 0) {
      const scale = (viewportWidth - 70) / (totalContentWidth - 70);
      for (const col of cols) {
        widths[col] = Math.round(widths[col] * scale);
      }
    }

    this._columnWidths = widths;
    StateManager.setColumnWidths(widths);
  }

  _buildHeader() {
    const cols = StateManager.visibleColumns;

    // Build colgroup for header table
    this._headerColgroup.innerHTML = `<col style="width:70px">`;
    this._bodyColgroup.innerHTML = `<col style="width:70px">`;
    for (const col of cols) {
      const w = this._columnWidths[col] || 150;
      this._headerColgroup.innerHTML += `<col style="width:${w}px">`;
      this._bodyColgroup.innerHTML += `<col style="width:${w}px">`;
    }

    // Build header row with drag-and-drop reorder
    const sortIndicator = StateManager.sortOrder === 'asc' ? ' <span class="sort-indicator">▲</span>'
      : StateManager.sortOrder === 'desc' ? ' <span class="sort-indicator">▼</span>' : '';
    const rowNumTh = document.createElement('th');
    rowNumTh.className = 'row-num';
    rowNumTh.innerHTML = `#${sortIndicator}`;
    rowNumTh.title = 'Click to sort';
    rowNumTh.addEventListener('click', () => {
      const current = StateManager.sortOrder;
      const next = current === null ? 'desc' : current === 'desc' ? 'asc' : null;
      StateManager.setSortOrder(next);
    });
    this._thead.innerHTML = '';
    this._thead.appendChild(rowNumTh);
    for (const col of cols) {
      const th = document.createElement('th');
      th.textContent = col;
      th.title = col;
      th.draggable = true;
      th.dataset.col = col;

      th.addEventListener('dragstart', (e) => {
        this._dragCol = col;
        th.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
      });
      th.addEventListener('dragend', () => {
        th.classList.remove('dragging');
        this._thead.querySelectorAll('th').forEach(h => h.classList.remove('drag-over'));
      });
      th.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        th.classList.add('drag-over');
      });
      th.addEventListener('dragleave', () => { th.classList.remove('drag-over'); });
      th.addEventListener('drop', (e) => {
        e.preventDefault();
        th.classList.remove('drag-over');
        const targetCol = col;
        if (this._dragCol && this._dragCol !== targetCol) {
          const newOrder = [...StateManager.visibleColumns];
          const fromIdx = newOrder.indexOf(this._dragCol);
          const toIdx = newOrder.indexOf(targetCol);
          if (fromIdx >= 0 && toIdx >= 0) {
            newOrder.splice(fromIdx, 1);
            newOrder.splice(toIdx, 0, this._dragCol);
            StateManager.setVisibleColumns(newOrder);
            Persistence.saveColumns(newOrder);
          }
        }
        this._dragCol = null;
      });

      // Resize handle
      const handle = document.createElement('div');
      handle.className = 'resize-handle';
      handle.addEventListener('mousedown', (e) => this._startResize(e, col));
      handle.addEventListener('dblclick', (e) => { e.stopPropagation(); this._autoFitColumn(col); });
      th.appendChild(handle);
      this._thead.appendChild(th);
    }
  }

  _updateLayout() {
    const totalRows = StateManager.filteredRowIndices.length;
    this._spacer.style.height = `${totalRows * ROW_HEIGHT}px`;

    // Update horizontal scroll
    const totalWidth = 70 + StateManager.visibleColumns.reduce((s, c) => s + (this._columnWidths[c] || 150), 0);
    const viewportWidth = this._scrollContainer.clientWidth;

    if (totalWidth > viewportWidth) {
      this._hscroll.classList.remove('hidden');
      this._hscrollInner.style.width = `${totalWidth}px`;
      this._scrollContainer.style.overflowX = 'hidden';
    } else {
      this._hscroll.classList.add('hidden');
      this._tableWrapper.style.transform = '';
      this._headerContainer.scrollLeft = 0;
      this._scrollContainer.style.overflowX = 'hidden';
    }
  }

  _onScroll() {
    this._renderVisibleRows();
    EventBus.emit('table-scroll', {
      scrollTop: this._scrollContainer.scrollTop,
      clientHeight: this._scrollContainer.clientHeight,
      scrollHeight: this._scrollContainer.scrollHeight
    });
  }

  _renderVisibleRows() {
    const container = this._scrollContainer;
    if (!container) return;
    const scrollTop = container.scrollTop;
    const viewportHeight = container.clientHeight;
    const indices = StateManager.filteredRowIndices;
    const totalRows = indices.length;

    if (totalRows === 0) {
      this._tbody.innerHTML = '';
      this._rowsContainer.style.transform = `translateY(0px)`;
      return;
    }

    let startIdx = Math.floor(scrollTop / ROW_HEIGHT) - BUFFER;
    startIdx = Math.max(0, startIdx);
    let endIdx = Math.ceil((scrollTop + viewportHeight) / ROW_HEIGHT) + BUFFER;
    endIdx = Math.min(totalRows, endIdx);

    // Only re-render if the range actually changed
    if (startIdx === this._lastRenderStart && endIdx === this._lastRenderEnd) return;
    this._lastRenderStart = startIdx;
    this._lastRenderEnd = endIdx;

    const cols = StateManager.visibleColumns;
    const rules = StateManager.highlightRules;
    const rows = StateManager.rows;

    // Position the rows container
    this._rowsContainer.style.transform = `translateY(${startIdx * ROW_HEIGHT}px)`;

    // Build rows HTML
    let html = '';
    for (let i = startIdx; i < endIdx; i++) {
      const rowIdx = indices[i];
      const row = rows[rowIdx];
      if (!row) continue;

      const isBookmarked = StateManager.isBookmarked(rowIdx);
      html += `<tr class="data-row${isBookmarked ? ' bookmarked' : ''}" data-row="${rowIdx}">`;
      const relTimeHtml = this._getRelTimeHtml(rowIdx);
      const bmSvg = isBookmarked
        ? '<svg viewBox="0 0 24 24" fill="#ff9800" stroke="#ff9800" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="#ff9800" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>';
      const bmBtn = `<button class="bookmark-btn${isBookmarked ? ' active' : ''}" data-bmrow="${rowIdx}" title="${isBookmarked ? 'Remove bookmark' : 'Bookmark this row'}">${bmSvg}</button>`;
      html += `<td class="row-num">${bmBtn}${rowIdx + 1}${relTimeHtml}</td>`;

      for (const col of cols) {
        const val = row[col] || '';
        const hasNote = NoteStore.hasNote(rowIdx, col);
        const noteClass = hasNote ? ' has-note' : '';
        const noteTitle = hasNote ? ` title="${escapeHtml(NoteStore.getNote(rowIdx, col))}"` : '';

        let cellHtml;
        let cellHighlightColors = [];
        if (rules.length > 0) {
          const highlights = HighlightEngine.getHighlights(val, rules);
          if (highlights.length > 0) {
            cellHtml = HighlightEngine.applyHighlights(val, highlights);
            // Collect unique colors in order for the bar
            const seen = new Set();
            for (const h of highlights) {
              if (!seen.has(h.color)) {
                seen.add(h.color);
                cellHighlightColors.push(h.color);
              }
            }
          } else if (detectJSON(val)) {
            cellHtml = highlightJSONSyntax(escapeHtml(val));
          } else {
            cellHtml = escapeHtml(val);
          }
        } else if (detectJSON(val)) {
          cellHtml = highlightJSONSyntax(escapeHtml(val));
        } else {
          cellHtml = escapeHtml(val);
        }

        // Build highlight color bar HTML
        let barHtml = '';
        if (cellHighlightColors.length > 0) {
          barHtml = '<div class="highlight-bar">' +
            cellHighlightColors.map(c => `<div class="hl-seg" style="background:${c}"></div>`).join('') +
            '</div>';
        }

        // Build watch-change dots
        let watchHtml = '';
        const watchChanges = WatchEngine.getChangesForCell(rowIdx, col);
        if (watchChanges.length > 0) {
          watchHtml = '<div class="watch-dots">' +
            watchChanges.map(w => `<div class="watch-dot" style="background:${w.color}" title="◆ ${escapeHtml(w.keyPath)}"></div>`).join('') +
            '</div>';
        }

        const excludeBtn = `<button class="cell-exclude-btn" data-excol="${escapeHtml(col)}" data-exval="${escapeHtml(val)}" title="Exclude rows where ${escapeHtml(col)} equals this value">&times;</button>`;
        html += `<td class="${noteClass}" data-col="${escapeHtml(col)}"${noteTitle}><div class="cell-wrap">${cellHtml}</div>${barHtml}${watchHtml}${excludeBtn}</td>`;
      }
      html += '</tr>';
    }

    this._tbody.innerHTML = html;

    // Attach click handlers for cells
    this._tbody.querySelectorAll('td:not(.row-num)').forEach(td => {
      td.addEventListener('click', (e) => {
        this._onCellClick(e, td);
        const tr = td.closest('tr');
        this._selectRow(parseInt(tr.dataset.row, 10));
      });
      td.addEventListener('contextmenu', (e) => this._onCellContext(e, td));
    });

    // Attach click handlers for quick-exclude buttons
    this._tbody.querySelectorAll('.cell-exclude-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const col = btn.dataset.excol;
        const val = btn.dataset.exval;
        const rule = FilterEngine.createRule(col, 'equals', val);
        const notGroup = FilterEngine.createGroup('AND');
        notGroup.negate = true;
        notGroup.children.push(rule);
        StateManager.addFilterNode(notGroup, 'root');
        Persistence.saveFilters(StateManager.filterTree);
      });
    });

    // Attach click handlers for bookmark buttons
    this._tbody.querySelectorAll('.bookmark-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const rowIdx = parseInt(btn.dataset.bmrow, 10);
        StateManager.toggleBookmark(rowIdx);
        Persistence.saveBookmarks(StateManager.bookmarks);
      });
    });

    // Attach click handlers for row number cells
    this._tbody.querySelectorAll('td.row-num').forEach(td => {
      td.addEventListener('click', (e) => {
        if (e.target.closest('.bookmark-btn')) return;
        const tr = td.closest('tr');
        const rowIdx = parseInt(tr.dataset.row, 10);
        this._selectRow(rowIdx);
        EventBus.emit('open-row-filter-dialog', rowIdx);
      });
      td.style.cursor = 'pointer';
    });

    // Apply selected state to current render
    this._applySelectedClass();
  }

  _onCellClick(e, td) {
    const tr = td.closest('tr');
    const rowIdx = parseInt(tr.dataset.row, 10);
    const col = td.dataset.col;
    const val = StateManager.rows[rowIdx]?.[col] || '';

    EventBus.emit('cell-click', { rowIndex: rowIdx, column: col, value: val });
  }

  _onCellContext(e, td) {
    e.preventDefault();
    const tr = td.closest('tr');
    const rowIdx = parseInt(tr.dataset.row, 10);
    const col = td.dataset.col;

    EventBus.emit('cell-context', { rowIndex: rowIdx, column: col, x: e.clientX, y: e.clientY });
  }

  _startResize(e, col) {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startWidth = this._columnWidths[col] || 150;
    const handle = e.target;
    handle.classList.add('active');
    this._resizing = true;

    const onMove = (e) => {
      const delta = e.clientX - startX;
      const newWidth = Math.max(MIN_COL_WIDTH, startWidth + delta);
      this._columnWidths[col] = newWidth;
      this._updateColWidths();
    };

    const onUp = () => {
      handle.classList.remove('active');
      this._resizing = false;
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      StateManager.setColumnWidths(this._columnWidths);
      Persistence.saveColumnWidths(this._columnWidths);
      this._updateLayout();
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  }

  _updateColWidths() {
    const cols = StateManager.visibleColumns;
    const headerColElements = this._headerColgroup.querySelectorAll('col');
    const bodyColElements = this._bodyColgroup.querySelectorAll('col');

    for (let i = 0; i < cols.length; i++) {
      const w = this._columnWidths[cols[i]] || 150;
      if (headerColElements[i + 1]) headerColElements[i + 1].style.width = `${w}px`;
      if (bodyColElements[i + 1]) bodyColElements[i + 1].style.width = `${w}px`;
    }
  }

  _autoFitColumn(col) {
    const rows = StateManager.rows;
    const indices = StateManager.filteredRowIndices;
    let maxLen = col.length;

    // Sample visible rows
    const scrollTop = this._scrollContainer.scrollTop;
    const viewportHeight = this._scrollContainer.clientHeight;
    const startIdx = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - 5);
    const endIdx = Math.min(indices.length, Math.ceil((scrollTop + viewportHeight) / ROW_HEIGHT) + 5);

    for (let i = startIdx; i < endIdx; i++) {
      const val = rows[indices[i]]?.[col] || '';
      maxLen = Math.max(maxLen, val.length);
    }

    const newWidth = Math.max(MIN_COL_WIDTH, Math.min(MAX_COL_WIDTH, maxLen * 7.2 + 20));
    this._columnWidths[col] = Math.round(newWidth);
    this._updateColWidths();
    this._updateLayout();
    StateManager.setColumnWidths(this._columnWidths);
    Persistence.saveColumnWidths(this._columnWidths);
  }

  _computeTimestamps() {
    const rows = StateManager.rows;
    const headers = StateManager.headers;

    // Find the time column — try _time, then @timestamp, then first column with 'time' in name
    let timeCol = null;
    if (headers.includes('_time')) timeCol = '_time';
    else if (headers.includes('@timestamp')) timeCol = '@timestamp';
    else timeCol = headers.find(h => /time/i.test(h)) || null;

    if (!timeCol || rows.length === 0) {
      this._firstTimestamp = null;
      this._rowTimestamps = null;
      return;
    }

    // Parse all timestamps
    const timestamps = new Array(rows.length);
    let first = Infinity;
    for (let i = 0; i < rows.length; i++) {
      const raw = rows[i][timeCol];
      if (raw) {
        const t = new Date(raw).getTime();
        if (!isNaN(t)) {
          timestamps[i] = t;
          if (t < first) first = t;
        } else {
          timestamps[i] = null;
        }
      } else {
        timestamps[i] = null;
      }
    }

    this._firstTimestamp = first === Infinity ? null : first;
    this._rowTimestamps = timestamps;
  }

  _getRelTimeHtml(rowIdx) {
    if (this._firstTimestamp === null || !this._rowTimestamps || this._rowTimestamps[rowIdx] === null) {
      return '';
    }
    const deltaMs = this._rowTimestamps[rowIdx] - this._firstTimestamp;
    return `<span class="rel-time">+${this._formatDelta(deltaMs)}</span>`;
  }

  _formatDelta(ms) {
    if (ms < 0) ms = 0;
    if (ms < 1000) return `${ms}ms`;
    const totalSec = ms / 1000;
    if (totalSec < 60) return `${totalSec.toFixed(1)}s`;
    const min = Math.floor(totalSec / 60);
    const sec = (totalSec % 60).toFixed(1);
    if (min < 60) return `${min}m${sec}s`;
    const hr = Math.floor(min / 60);
    const remMin = min % 60;
    return `${hr}h${remMin}m`;
  }

  _scrollToRow(rowIdx) {
    const displayIdx = StateManager.filteredRowIndices.indexOf(rowIdx);
    if (displayIdx < 0) return;
    this._scrollContainer.scrollTop = displayIdx * ROW_HEIGHT;
    this._selectRow(rowIdx);
  }

  _onResize() {
    this._updateLayout();
    this._lastRenderStart = -1;
    this._renderVisibleRows();
  }

  _selectRow(rowIdx) {
    this._selectedRowIdx = rowIdx;
    this._applySelectedClass();
  }

  _applySelectedClass() {
    if (!this._tbody) return;
    this._tbody.querySelectorAll('tr.selected').forEach(tr => tr.classList.remove('selected'));
    if (this._selectedRowIdx >= 0) {
      const tr = this._tbody.querySelector(`tr[data-row="${this._selectedRowIdx}"]`);
      if (tr) tr.classList.add('selected');
    }
  }
}

customElements.define('log-table', LogTable);
