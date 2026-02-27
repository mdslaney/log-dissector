import { EventBus } from '../services/event-bus.js';
import { StateManager } from '../services/state-manager.js';

const template = document.createElement('template');
template.innerHTML = `
<style>
  :host {
    display: flex;
    flex-direction: column;
    height: 100vh;
    width: 100vw;
    overflow: hidden;
    background: var(--color-bg);
    color: var(--color-text);
  }
  .dropzone-view {
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: center;
  }
  .main-view {
    display: none;
    flex-direction: column;
    flex: 1;
    overflow: hidden;
  }
  .main-view.active {
    display: flex;
  }
  .content-area {
    display: flex;
    flex: 1;
    overflow: hidden;
    position: relative;
  }
  .table-area {
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    position: relative;
  }
  .side-panels {
    display: flex;
    flex-shrink: 0;
  }
</style>
<div class="dropzone-view">
  <file-dropzone></file-dropzone>
</div>
<div class="main-view">
  <app-toolbar></app-toolbar>
  <div class="content-area">
    <div class="table-area">
      <log-table></log-table>
    </div>
    <div class="side-panels">
      <ladder-panel></ladder-panel>
      <bookmark-panel></bookmark-panel>
      <watch-panel></watch-panel>
      <mini-map></mini-map>
    </div>
  </div>
</div>
<cell-dialog></cell-dialog>
<row-filter-dialog></row-filter-dialog>
<note-editor></note-editor>
<confirm-dialog></confirm-dialog>
`;

class AppShell extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
  }

  connectedCallback() {
    this._dropzoneView = this.shadowRoot.querySelector('.dropzone-view');
    this._mainView = this.shadowRoot.querySelector('.main-view');

    EventBus.on('file-loaded', () => this._showMainView());
    EventBus.on('state-cleared', () => this._showDropzone());
    EventBus.on('show-dropzone', () => this._showDropzone());

    // If data already loaded (e.g. hot reload), show main view
    if (StateManager.rows.length > 0) {
      this._showMainView();
    }
  }

  _showMainView() {
    this._dropzoneView.style.display = 'none';
    this._mainView.classList.add('active');
  }

  _showDropzone() {
    this._mainView.classList.remove('active');
    this._dropzoneView.style.display = 'flex';
  }
}

customElements.define('app-shell', AppShell);
