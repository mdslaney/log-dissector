import { EventBus } from '../services/event-bus.js';
import { StateManager } from '../services/state-manager.js';
import { CsvService } from '../services/csv-service.js';
import { Persistence } from '../services/persistence.js';
import { NoteStore } from '../services/note-store.js';

const template = document.createElement('template');
template.innerHTML = `
<style>
  :host {
    display: block;
  }
  .dropzone {
    width: 500px;
    max-width: 90vw;
    padding: 60px 40px;
    border: 2.5px dashed var(--color-border);
    border-radius: var(--radius);
    background: var(--color-surface);
    text-align: center;
    transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
    cursor: pointer;
    position: relative;
  }
  .dropzone.drag-over {
    border-color: var(--color-accent);
    background: var(--color-row-hover);
    box-shadow: var(--shadow);
  }
  .icon {
    font-size: 48px;
    margin-bottom: 16px;
    opacity: 0.6;
  }
  h2 {
    font-size: 18px;
    font-weight: 600;
    margin-bottom: 8px;
    color: var(--color-text);
  }
  p {
    color: var(--color-text-secondary);
    font-size: 13px;
    margin-bottom: 20px;
  }
  .btn {
    display: inline-block;
    padding: 8px 24px;
    background: var(--color-accent);
    color: #fff;
    border: none;
    border-radius: var(--radius-sm);
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: background 0.15s;
  }
  .btn:hover {
    background: var(--color-accent-hover);
  }
  input[type="file"] {
    display: none;
  }
  .supported {
    margin-top: 16px;
    font-size: 11px;
    color: var(--color-text-muted);
  }
  .reload-note {
    margin-top: 14px;
    padding: 10px 16px;
    background: var(--color-surface-alt);
    border: 1px solid var(--color-border-light);
    border-radius: var(--radius-sm);
    font-size: 11px;
    color: var(--color-text-secondary);
    line-height: 1.5;
    text-align: left;
  }
  .reload-note .last-file {
    font-family: var(--font-mono);
    color: var(--color-accent);
    font-weight: 600;
    word-break: break-all;
  }
  .spinner-overlay {
    display: none;
    position: absolute;
    inset: 0;
    background: var(--color-surface);
    border-radius: var(--radius);
    z-index: 10;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
  }
  .spinner-overlay.active {
    display: flex;
  }
  .spinner {
    width: 36px;
    height: 36px;
    border: 3px solid var(--color-border);
    border-top-color: var(--color-accent);
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  .spinner-text {
    font-size: 13px;
    color: var(--color-text-secondary);
  }
</style>
<div class="dropzone">
  <div class="spinner-overlay">
    <div class="spinner"></div>
    <div class="spinner-text">Loading log file...</div>
  </div>
  <div class="icon">📁</div>
  <h2>Drop your log file here</h2>
  <p>or click to browse</p>
  <button class="btn">Browse Files</button>
  <input type="file" accept=".csv,.logview.json">
  <div class="supported">Supports .csv and .logview.json files</div>
  <div class="reload-note" style="display:none"></div>
</div>
`;

class FileDropzone extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
  }

  connectedCallback() {
    this._zone = this.shadowRoot.querySelector('.dropzone');
    this._input = this.shadowRoot.querySelector('input[type="file"]');
    this._btn = this.shadowRoot.querySelector('.btn');
    this._spinnerOverlay = this.shadowRoot.querySelector('.spinner-overlay');
    this._reloadNote = this.shadowRoot.querySelector('.reload-note');

    this._zone.addEventListener('dragenter', (e) => this._onDragEnter(e));
    this._zone.addEventListener('dragover', (e) => this._onDragOver(e));
    this._zone.addEventListener('dragleave', (e) => this._onDragLeave(e));
    this._zone.addEventListener('drop', (e) => this._onDrop(e));
    this._zone.addEventListener('click', () => this._input.click());
    this._btn.addEventListener('click', (e) => { e.stopPropagation(); this._input.click(); });
    this._input.addEventListener('change', (e) => this._onFileSelect(e));

    // Show reload note with last opened filename
    this._showReloadNote();
  }

  _showReloadNote() {
    const lastFile = Persistence.loadFileName();
    if (lastFile) {
      this._reloadNote.innerHTML =
        `<strong>Note:</strong> Log data is not stored in browser memory due to its large size and will need to be reopened.<br>` +
        `Last opened: <span class="last-file">${lastFile}</span>`;
      this._reloadNote.style.display = 'block';
    }
  }

  _onDragEnter(e) {
    e.preventDefault();
    this._zone.classList.add('drag-over');
  }

  _onDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  }

  _onDragLeave(e) {
    e.preventDefault();
    if (!this._zone.contains(e.relatedTarget)) {
      this._zone.classList.remove('drag-over');
    }
  }

  async _onDrop(e) {
    e.preventDefault();
    this._zone.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file) await this._handleFile(file);
  }

  async _onFileSelect(e) {
    const file = e.target.files[0];
    if (file) await this._handleFile(file);
    this._input.value = '';
  }

  async _handleFile(file) {
    // If there's already data loaded, prompt to export first
    if (StateManager.rows.length > 0) {
      const dialog = document.querySelector('app-shell')?.shadowRoot?.querySelector('confirm-dialog');
      if (dialog) {
        const result = await dialog.show(
          'Load New File',
          'Download current session config before loading a new file?',
          ['Download & Continue', 'Continue Without Saving', 'Cancel']
        );
        if (result === 'Cancel') return;
        if (result === 'Download & Continue') {
          Persistence.exportConfig(StateManager, NoteStore);
        }
      }
      NoteStore.clear();
    }

    if (file.name.endsWith('.logview.json')) {
      await this._handleConfigFile(file);
    } else {
      // Show loading spinner
      this._spinnerOverlay.classList.add('active');
      this.shadowRoot.querySelector('.spinner-text').textContent = `Loading ${file.name}...`;

      // Use requestAnimationFrame + setTimeout to ensure the spinner renders before blocking parse
      await new Promise(r => requestAnimationFrame(() => setTimeout(r, 50)));

      try {
        await CsvService.parseFile(file);
        Persistence.saveFileName(file.name);
      } finally {
        this._spinnerOverlay.classList.remove('active');
      }
    }
  }

  async _handleConfigFile(file) {
    const text = await file.text();
    try {
      const config = JSON.parse(text);
      const origFileName = Persistence.importConfig(config, StateManager, NoteStore);
      // Show a message that they need to load the CSV
      const zone = this.shadowRoot.querySelector('h2');
      zone.textContent = `Config loaded! Now drop: ${origFileName}`;
    } catch (err) {
      console.error('Invalid config file:', err);
    }
  }
}

customElements.define('file-dropzone', FileDropzone);
