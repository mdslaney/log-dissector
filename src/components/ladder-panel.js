import { EventBus } from '../services/event-bus.js';
import { StateManager } from '../services/state-manager.js';
import { escapeHtml } from '../utils/dom-utils.js';

/**
 * Regex to detect UML sequence-diagram style entries in cell values.
 * Matches patterns like:
 *   ras->>fsep: sched_del -> fs: 10.192.133.182
 *   app1->app2: message
 *   fsep ->> ras : CHANNEL_CREATE
 */
const LADDER_RE = /([a-zA-Z][a-zA-Z0-9_-]*)\s?(->>?)\s?([a-zA-Z][a-zA-Z0-9_-]*)\s?:\s?(.*)/;

const template = document.createElement('template');
template.innerHTML = `
<style>
  :host {
    display: none;
    width: 320px;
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
  .header .count {
    font-size: 10px;
    color: var(--color-text-muted);
    margin-left: 6px;
    font-weight: 400;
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
  .filter-bar {
    padding: 8px 12px;
    border-bottom: 1px solid var(--color-border-light);
    flex-shrink: 0;
  }
  .filter-input {
    width: 100%;
    padding: 4px 8px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: var(--color-surface-alt);
    color: var(--color-text);
    font-size: 11px;
    box-sizing: border-box;
  }
  .filter-input:focus {
    border-color: var(--color-accent);
    outline: none;
  }
  .ladder-list {
    flex: 1;
    overflow-y: auto;
    padding: 4px 0;
  }
  .ladder-item {
    display: flex;
    flex-direction: column;
    padding: 6px 12px;
    border-bottom: 1px solid var(--color-border-light);
    cursor: pointer;
    transition: background 0.1s;
  }
  .ladder-item:hover {
    background: var(--color-row-hover);
  }
  .ladder-top {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 2px;
  }
  .ladder-row {
    color: var(--color-accent);
    cursor: pointer;
    flex-shrink: 0;
    font-family: var(--font-mono);
    font-size: 10px;
    min-width: 36px;
  }
  .ladder-row:hover {
    text-decoration: underline;
  }
  .ladder-arrow {
    font-size: 11px;
    font-family: var(--font-mono);
    color: var(--color-text-secondary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .ladder-from {
    color: var(--color-accent);
    font-weight: 600;
  }
  .ladder-to {
    color: #e57373;
    font-weight: 600;
  }
  .ladder-msg {
    font-size: 10px;
    font-family: var(--font-mono);
    color: var(--color-text-muted);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    padding-left: 42px;
  }
  .ladder-col {
    font-size: 9px;
    color: var(--color-text-muted);
    padding-left: 42px;
    opacity: 0.6;
  }
  .empty-state {
    padding: 20px 12px;
    text-align: center;
    color: var(--color-text-muted);
    font-size: 12px;
  }
  .participant-legend {
    padding: 8px 12px;
    border-bottom: 1px solid var(--color-border-light);
    flex-shrink: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }
  .participant-tag {
    font-size: 10px;
    font-family: var(--font-mono);
    padding: 2px 6px;
    border-radius: 10px;
    background: var(--color-surface-alt);
    border: 1px solid var(--color-border);
    color: var(--color-text);
    cursor: pointer;
    transition: opacity 0.15s;
  }
  .participant-tag:hover {
    border-color: var(--color-accent);
  }
  .participant-tag.dimmed {
    opacity: 0.35;
  }
</style>
<div class="header">
  <h3>🪜 Ladder <span class="count"></span></h3>
  <button class="close-btn" title="Close">✕</button>
</div>
<div class="filter-bar">
  <input type="text" class="filter-input" placeholder="Filter (from, to, or message)...">
</div>
<div class="participant-legend"></div>
<div class="ladder-list"></div>
`;

class LadderPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
    this._entries = [];
    this._participants = new Set();
    this._activeParticipants = new Set(); // empty = all visible
    this._filterText = '';
  }

  connectedCallback() {
    this._countEl = this.shadowRoot.querySelector('.count');
    this._listEl = this.shadowRoot.querySelector('.ladder-list');
    this._legendEl = this.shadowRoot.querySelector('.participant-legend');
    this._filterInput = this.shadowRoot.querySelector('.filter-input');

    this.shadowRoot.querySelector('.close-btn').addEventListener('click', () => {
      EventBus.emit('toggle-ladder-panel');
    });

    this._filterInput.addEventListener('input', () => {
      this._filterText = this._filterInput.value.toLowerCase();
      this._render();
    });

    EventBus.on('toggle-ladder-panel', () => this.classList.toggle('open'));
    EventBus.on('file-loaded', () => this._scan());
    EventBus.on('search-changed', () => this._render());
  }

  /** Scan every cell in every row for ladder patterns */
  _scan() {
    const rows = StateManager.rows;
    const headers = StateManager.headers;
    this._entries = [];
    this._participants = new Set();

    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      for (const col of headers) {
        const val = row[col];
        if (!val || typeof val !== 'string') continue;
        const m = LADDER_RE.exec(val);
        if (m) {
          const from = m[1];
          const to = m[3];
          this._participants.add(from);
          this._participants.add(to);
          this._entries.push({
            from,
            arrow: m[2],
            to,
            message: m[4].trim(),
            rowIndex: r,
            column: col,
            raw: val
          });
        }
      }
    }

    this._activeParticipants = new Set(); // reset; empty = show all
    this._buildLegend();
    this._render();
  }

  _buildLegend() {
    this._legendEl.innerHTML = '';
    if (this._participants.size === 0) {
      this._legendEl.style.display = 'none';
      return;
    }
    this._legendEl.style.display = 'flex';

    const sorted = [...this._participants].sort();
    for (const name of sorted) {
      const tag = document.createElement('span');
      tag.className = 'participant-tag';
      tag.textContent = name;
      tag.title = `Toggle ${name}`;
      tag.addEventListener('click', () => this._toggleParticipant(name));
      this._legendEl.appendChild(tag);
    }
  }

  _toggleParticipant(name) {
    if (this._activeParticipants.size === 0) {
      // Nothing filtered yet — select only this participant
      this._activeParticipants = new Set([name]);
    } else if (this._activeParticipants.has(name)) {
      this._activeParticipants.delete(name);
      if (this._activeParticipants.size === 0) {
        // cleared last filter — show all
      }
    } else {
      this._activeParticipants.add(name);
    }
    this._updateLegendStyles();
    this._render();
  }

  _updateLegendStyles() {
    const tags = this._legendEl.querySelectorAll('.participant-tag');
    tags.forEach(tag => {
      if (this._activeParticipants.size === 0) {
        tag.classList.remove('dimmed');
      } else {
        tag.classList.toggle('dimmed', !this._activeParticipants.has(tag.textContent));
      }
    });
  }

  _getFilteredEntries() {
    const visibleSet = new Set(StateManager.filteredRowIndices);
    return this._entries.filter(e => {
      // Row-level filter: only show entries for visible rows
      if (!visibleSet.has(e.rowIndex)) return false;
      // Participant filter
      if (this._activeParticipants.size > 0) {
        if (!this._activeParticipants.has(e.from) && !this._activeParticipants.has(e.to)) {
          return false;
        }
      }
      // Text filter
      if (this._filterText) {
        const hay = `${e.from} ${e.to} ${e.message} ${e.column}`.toLowerCase();
        if (!hay.includes(this._filterText)) return false;
      }
      return true;
    });
  }

  _render() {
    const filtered = this._getFilteredEntries();

    // Update count
    if (this._entries.length === 0) {
      this._countEl.textContent = '';
    } else if (filtered.length === this._entries.length) {
      this._countEl.textContent = `(${this._entries.length})`;
    } else {
      this._countEl.textContent = `(${filtered.length} / ${this._entries.length})`;
    }

    if (this._entries.length === 0) {
      this._listEl.innerHTML = '<div class="empty-state">No sequence-diagram entries found.<br><br>Looks for patterns like:<br><code>app1-&gt;&gt;app2: message</code></div>';
      return;
    }

    if (filtered.length === 0) {
      this._listEl.innerHTML = '<div class="empty-state">No matches for current filter</div>';
      return;
    }

    // Build list
    const frag = document.createDocumentFragment();
    for (const entry of filtered) {
      const item = document.createElement('div');
      item.className = 'ladder-item';
      item.title = entry.raw;
      item.addEventListener('click', () => {
        EventBus.emit('scroll-to-row', entry.rowIndex);
      });

      // Top row: row# + from -> to
      const top = document.createElement('div');
      top.className = 'ladder-top';

      const rowLink = document.createElement('span');
      rowLink.className = 'ladder-row';
      rowLink.textContent = `#${entry.rowIndex + 1}`;

      const arrow = document.createElement('span');
      arrow.className = 'ladder-arrow';
      arrow.innerHTML = `<span class="ladder-from">${escapeHtml(entry.from)}</span> ${escapeHtml(entry.arrow)} <span class="ladder-to">${escapeHtml(entry.to)}</span>`;

      top.appendChild(rowLink);
      top.appendChild(arrow);
      item.appendChild(top);

      // Message
      if (entry.message) {
        const msg = document.createElement('div');
        msg.className = 'ladder-msg';
        msg.textContent = entry.message;
        msg.title = entry.message;
        item.appendChild(msg);
      }

      frag.appendChild(item);
    }

    this._listEl.innerHTML = '';
    this._listEl.appendChild(frag);
  }
}

customElements.define('ladder-panel', LadderPanel);
