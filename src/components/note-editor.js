import { EventBus } from '../services/event-bus.js';
import { NoteStore } from '../services/note-store.js';
import { Persistence } from '../services/persistence.js';

const template = document.createElement('template');
template.innerHTML = `
<style>
  :host {
    display: none;
    position: fixed;
    z-index: 1001;
  }
  :host(.open) {
    display: block;
  }
  .popover {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    box-shadow: var(--shadow-lg);
    padding: 12px;
    width: 300px;
  }
  .title {
    font-size: 11px;
    color: var(--color-text-secondary);
    margin-bottom: 8px;
    font-weight: 600;
  }
  textarea {
    width: 100%;
    min-height: 80px;
    padding: 8px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: var(--color-surface-alt);
    color: var(--color-text);
    font-family: var(--font-sans);
    font-size: 12px;
    resize: vertical;
    outline: none;
    box-sizing: border-box;
  }
  textarea:focus {
    border-color: var(--color-accent);
  }
  .actions {
    display: flex;
    gap: 6px;
    margin-top: 8px;
    justify-content: flex-end;
  }
  button {
    padding: 4px 12px;
    font-size: 11px;
    border-radius: var(--radius-sm);
    border: 1px solid var(--color-border);
    cursor: pointer;
    background: var(--color-surface-alt);
    color: var(--color-text);
    transition: background 0.1s;
  }
  button:hover {
    background: var(--color-row-hover);
  }
  .save {
    background: var(--color-accent);
    color: #fff;
    border-color: var(--color-accent);
  }
  .delete {
    color: var(--color-danger);
    border-color: var(--color-danger);
  }
</style>
<div class="popover">
  <div class="title">Cell Note</div>
  <textarea placeholder="Add a note..."></textarea>
  <div class="actions">
    <button class="delete">Delete</button>
    <button class="cancel">Cancel</button>
    <button class="save">Save</button>
  </div>
</div>
`;

class NoteEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
    this._rowIndex = null;
    this._column = null;
  }

  connectedCallback() {
    this._textarea = this.shadowRoot.querySelector('textarea');

    this.shadowRoot.querySelector('.save').addEventListener('click', () => {
      if (this._rowIndex !== null) {
        NoteStore.setNote(this._rowIndex, this._column, this._textarea.value);
        Persistence.saveNotes(NoteStore.getAllNotes());
      }
      this.close();
    });

    this.shadowRoot.querySelector('.delete').addEventListener('click', () => {
      if (this._rowIndex !== null) {
        NoteStore.deleteNote(this._rowIndex, this._column);
        Persistence.saveNotes(NoteStore.getAllNotes());
      }
      this.close();
    });

    this.shadowRoot.querySelector('.cancel').addEventListener('click', () => this.close());

    EventBus.on('cell-context', (data) => this.open(data));

    // Close on click outside
    document.addEventListener('mousedown', (e) => {
      if (this.classList.contains('open') && !this.shadowRoot.contains(e.composedPath()[0])) {
        this.close();
      }
    });
  }

  open({ rowIndex, column, x, y }) {
    this._rowIndex = rowIndex;
    this._column = column;

    const note = NoteStore.getNote(rowIndex, column);
    this._textarea.value = note || '';

    // Position near click
    const maxX = window.innerWidth - 320;
    const maxY = window.innerHeight - 200;
    this.style.left = `${Math.min(x, maxX)}px`;
    this.style.top = `${Math.min(y, maxY)}px`;

    this.classList.add('open');
    this._textarea.focus();
  }

  close() {
    this.classList.remove('open');
    this._rowIndex = null;
    this._column = null;
  }
}

customElements.define('note-editor', NoteEditor);
