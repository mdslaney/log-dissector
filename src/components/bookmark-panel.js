import { EventBus } from '../services/event-bus.js';
import { StateManager } from '../services/state-manager.js';
import { Persistence } from '../services/persistence.js';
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
  .header .count {
    font-size: 10px;
    color: var(--color-text-muted);
    margin-left: 6px;
    font-weight: 400;
  }
  .header-actions {
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .clear-btn, .close-btn {
    background: none;
    border: none;
    cursor: pointer;
    color: var(--color-text-muted);
    font-size: 12px;
    padding: 2px 4px;
  }
  .clear-btn:hover {
    color: var(--color-danger, #e53935);
  }
  .close-btn {
    font-size: 14px;
  }
  .close-btn:hover {
    color: var(--color-text);
  }
  .bookmark-list {
    flex: 1;
    overflow-y: auto;
    padding: 4px 0;
  }
  .bookmark-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 6px 12px;
    border-bottom: 1px solid var(--color-border-light);
    cursor: pointer;
    transition: background 0.1s;
    font-family: var(--font-mono);
    font-size: 11px;
  }
  .bookmark-item:hover {
    background: var(--color-row-hover);
  }
  .bookmark-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
    overflow: hidden;
    flex: 1;
  }
  .bookmark-row {
    color: var(--color-accent);
    font-weight: 600;
    font-size: 11px;
  }
  .bookmark-preview {
    font-size: 10px;
    color: var(--color-text-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .bookmark-remove {
    background: none;
    border: none;
    cursor: pointer;
    color: var(--color-text-muted);
    font-size: 13px;
    padding: 2px 4px;
    flex-shrink: 0;
    opacity: 0;
    transition: opacity 0.15s, color 0.15s;
  }
  .bookmark-item:hover .bookmark-remove {
    opacity: 1;
  }
  .bookmark-remove:hover {
    color: var(--color-danger, #e53935);
  }
  .empty-state {
    padding: 20px 12px;
    text-align: center;
    color: var(--color-text-muted);
    font-size: 12px;
  }
  .empty-state .hint {
    margin-top: 8px;
    font-size: 10px;
    opacity: 0.7;
  }
</style>
<div class="header">
  <h3>🔖 Bookmarks <span class="count"></span></h3>
  <div class="header-actions">
    <button class="clear-btn" title="Clear All Bookmarks">🗑</button>
    <button class="close-btn" title="Close">✕</button>
  </div>
</div>
<div class="bookmark-list"></div>
`;

class BookmarkPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
  }

  connectedCallback() {
    this._countEl = this.shadowRoot.querySelector('.count');
    this._listEl = this.shadowRoot.querySelector('.bookmark-list');

    this.shadowRoot.querySelector('.close-btn').addEventListener('click', () => {
      EventBus.emit('toggle-bookmark-panel');
    });

    this.shadowRoot.querySelector('.clear-btn').addEventListener('click', () => {
      StateManager.clearBookmarks();
      Persistence.saveBookmarks(StateManager.bookmarks);
    });

    EventBus.on('toggle-bookmark-panel', () => this.classList.toggle('open'));
    EventBus.on('bookmarks-changed', () => this._render());
    EventBus.on('file-loaded', () => this._render());
  }

  _render() {
    const bookmarks = StateManager.bookmarks;
    const sorted = [...bookmarks].sort((a, b) => a - b);

    // Update count
    this._countEl.textContent = bookmarks.size > 0 ? `(${bookmarks.size})` : '';

    if (sorted.length === 0) {
      this._listEl.innerHTML = '<div class="empty-state">No bookmarked rows<div class="hint">Click the bookmark icon on a row number to bookmark it</div></div>';
      return;
    }

    const frag = document.createDocumentFragment();
    const rows = StateManager.rows;
    const cols = StateManager.visibleColumns;

    for (const rowIdx of sorted) {
      const row = rows[rowIdx];
      if (!row) continue;

      const item = document.createElement('div');
      item.className = 'bookmark-item';
      item.addEventListener('click', () => {
        EventBus.emit('scroll-to-row', rowIdx);
      });

      const info = document.createElement('div');
      info.className = 'bookmark-info';

      const rowLabel = document.createElement('span');
      rowLabel.className = 'bookmark-row';
      rowLabel.textContent = `Row #${rowIdx + 1}`;

      // Show a preview from the first visible column with content
      const preview = document.createElement('span');
      preview.className = 'bookmark-preview';
      let previewText = '';
      for (const col of cols) {
        const val = row[col];
        if (val && typeof val === 'string' && val.trim()) {
          previewText = val.substring(0, 120);
          break;
        }
      }
      preview.textContent = previewText;
      preview.title = previewText;

      info.appendChild(rowLabel);
      info.appendChild(preview);

      const removeBtn = document.createElement('button');
      removeBtn.className = 'bookmark-remove';
      removeBtn.textContent = '✕';
      removeBtn.title = 'Remove bookmark';
      removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        StateManager.removeBookmark(rowIdx);
        Persistence.saveBookmarks(StateManager.bookmarks);
      });

      item.appendChild(info);
      item.appendChild(removeBtn);
      frag.appendChild(item);
    }

    this._listEl.innerHTML = '';
    this._listEl.appendChild(frag);
  }
}

customElements.define('bookmark-panel', BookmarkPanel);
