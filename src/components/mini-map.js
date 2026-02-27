import { EventBus } from '../services/event-bus.js';
import { StateManager } from '../services/state-manager.js';
import { NoteStore } from '../services/note-store.js';
import { HighlightEngine } from '../services/highlight-engine.js';
import { WatchEngine } from '../services/watch-engine.js';

const template = document.createElement('template');
template.innerHTML = `
<style>
  :host {
    display: block;
    width: var(--minimap-width);
    flex-shrink: 0;
    position: relative;
    background: var(--color-surface-alt);
    border-left: 1px solid var(--color-border-light);
    cursor: pointer;
  }
  canvas {
    display: block;
    width: 100%;
    height: 100%;
  }
  .viewport-indicator {
    position: absolute;
    left: 1px;
    right: 1px;
    background: var(--color-accent);
    opacity: 0.15;
    border-radius: 2px;
    pointer-events: none;
    transition: top 0.1s ease, height 0.1s ease;
  }
  .tooltip {
    position: fixed;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    padding: 2px 6px;
    font-size: 10px;
    color: var(--color-text);
    pointer-events: none;
    display: none;
    z-index: 100;
    white-space: nowrap;
  }
</style>
<canvas></canvas>
<div class="viewport-indicator"></div>
<div class="tooltip"></div>
`;

class MiniMap extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
    this._raf = null;
  }

  connectedCallback() {
    this._canvas = this.shadowRoot.querySelector('canvas');
    this._ctx = this._canvas.getContext('2d');
    this._viewport = this.shadowRoot.querySelector('.viewport-indicator');
    this._tooltip = this.shadowRoot.querySelector('.tooltip');

    this.addEventListener('click', (e) => this._onClick(e));
    this.addEventListener('mousemove', (e) => this._onHover(e));
    this.addEventListener('mouseleave', () => {
      this._tooltip.style.display = 'none';
    });

    EventBus.on('file-loaded', () => this._scheduleRender());
    EventBus.on('search-changed', () => this._scheduleRender());
    EventBus.on('highlights-changed', () => this._scheduleRender());
    EventBus.on('notes-changed', () => this._scheduleRender());
    EventBus.on('watch-timelines-updated', () => this._scheduleRender());
    EventBus.on('bookmarks-changed', () => this._scheduleRender());
    EventBus.on('table-scroll', (info) => this._updateViewport(info));

    // Resize observer
    this._resizeObs = new ResizeObserver(() => this._scheduleRender());
    this._resizeObs.observe(this);
  }

  disconnectedCallback() {
    this._resizeObs?.disconnect();
  }

  _scheduleRender() {
    if (this._raf) cancelAnimationFrame(this._raf);
    this._raf = requestAnimationFrame(() => this._render());
  }

  _render() {
    const rect = this._canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    this._canvas.width = rect.width * dpr;
    this._canvas.height = rect.height * dpr;
    this._ctx.scale(dpr, dpr);

    const canvasH = rect.height;
    const canvasW = rect.width;
    const indices = StateManager.filteredRowIndices;
    const totalRows = indices.length;

    if (totalRows === 0) return;

    this._ctx.clearRect(0, 0, canvasW, canvasH);

    const rowToY = (displayIdx) => (displayIdx / totalRows) * canvasH;

    // Draw highlight marks
    const rules = StateManager.highlightRules;
    if (rules.length > 0) {
      const rows = StateManager.rows;
      const cols = StateManager.visibleColumns;
      // Sample for performance — mark every Nth row for large datasets
      const step = Math.max(1, Math.floor(totalRows / 2000));

      for (let i = 0; i < totalRows; i += step) {
        const rowIdx = indices[i];
        const row = rows[rowIdx];
        if (!row) continue;

        for (const col of cols) {
          const val = row[col];
          if (!val) continue;
          const highlights = HighlightEngine.getHighlights(val, rules);
          if (highlights.length > 0) {
            this._ctx.fillStyle = highlights[0].color;
            const y = rowToY(i);
            this._ctx.fillRect(2, y, canvasW - 4, Math.max(2, canvasH / totalRows));
            break;
          }
        }
      }
    }

    // Draw note marks
    const notedRows = NoteStore.getNotedRows();
    this._ctx.fillStyle = '#f0ad4e';
    for (const rowIdx of notedRows) {
      const displayIdx = indices.indexOf(rowIdx);
      if (displayIdx < 0) continue;
      const y = rowToY(displayIdx);
      this._ctx.beginPath();
      this._ctx.arc(canvasW / 2, y, 3, 0, Math.PI * 2);
      this._ctx.fill();
    }

    // Draw bookmark marks
    const bookmarks = StateManager.bookmarks;
    if (bookmarks.size > 0) {
      this._ctx.fillStyle = '#ff9800';
      for (const rowIdx of bookmarks) {
        const displayIdx = indices.indexOf(rowIdx);
        if (displayIdx < 0) continue;
        const y = rowToY(displayIdx);
        // Small bookmark flag on the right edge
        const flagW = 6;
        const flagH = 8;
        const fx = canvasW - flagW - 1;
        this._ctx.beginPath();
        this._ctx.moveTo(fx, y - flagH / 2);
        this._ctx.lineTo(fx + flagW, y - flagH / 2);
        this._ctx.lineTo(fx + flagW, y + flagH / 2);
        this._ctx.lineTo(fx + flagW / 2, y + flagH / 2 - 2);
        this._ctx.lineTo(fx, y + flagH / 2);
        this._ctx.closePath();
        this._ctx.fill();
      }
    }

    // Draw watch change marks (per-watch colors)
    const watchChanges = WatchEngine.getChangeRows();
    for (const [rowIdx, colors] of watchChanges) {
      const displayIdx = indices.indexOf(rowIdx);
      if (displayIdx < 0) continue;
      const y = rowToY(displayIdx);
      // Draw one diamond per unique color, slightly offset
      const uniqueColors = [...new Set(colors)];
      const totalW = uniqueColors.length * 6;
      const startX = canvasW / 2 - totalW / 2;
      for (let ci = 0; ci < uniqueColors.length; ci++) {
        this._ctx.fillStyle = uniqueColors[ci];
        const cx = startX + ci * 6 + 3;
        this._ctx.beginPath();
        this._ctx.moveTo(cx, y - 3);
        this._ctx.lineTo(cx + 3, y);
        this._ctx.lineTo(cx, y + 3);
        this._ctx.lineTo(cx - 3, y);
        this._ctx.closePath();
        this._ctx.fill();
      }
    }
  }

  _updateViewport(info) {
    if (!info) return;
    const { scrollTop, clientHeight, scrollHeight } = info;
    const myHeight = this.getBoundingClientRect().height;

    if (scrollHeight <= 0) return;

    const top = (scrollTop / scrollHeight) * myHeight;
    const height = (clientHeight / scrollHeight) * myHeight;

    this._viewport.style.top = `${top}px`;
    this._viewport.style.height = `${Math.max(8, height)}px`;
  }

  _onClick(e) {
    const rect = this.getBoundingClientRect();
    const fraction = (e.clientY - rect.top) / rect.height;
    const totalRows = StateManager.filteredRowIndices.length;
    const row = Math.floor(fraction * totalRows);
    const rowIdx = StateManager.filteredRowIndices[row];
    if (rowIdx !== undefined) {
      EventBus.emit('scroll-to-row', rowIdx);
    }
  }

  _onHover(e) {
    const rect = this.getBoundingClientRect();
    const fraction = (e.clientY - rect.top) / rect.height;
    const totalRows = StateManager.filteredRowIndices.length;
    const displayIdx = Math.floor(fraction * totalRows);
    const rowIdx = StateManager.filteredRowIndices[displayIdx];
    if (rowIdx !== undefined) {
      this._tooltip.textContent = `Row ${rowIdx + 1}`;
      this._tooltip.style.display = 'block';
      this._tooltip.style.left = `${rect.left - 70}px`;
      this._tooltip.style.top = `${e.clientY - 10}px`;
    }
  }
}

customElements.define('mini-map', MiniMap);
