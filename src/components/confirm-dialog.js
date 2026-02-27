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
    background: rgba(0, 0, 0, 0.4);
    z-index: 2000;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .dialog {
    background: var(--color-surface);
    border-radius: var(--radius);
    box-shadow: var(--shadow-lg);
    padding: 24px;
    min-width: 360px;
    max-width: 480px;
  }
  h3 {
    margin: 0 0 12px;
    font-size: 16px;
    color: var(--color-text);
  }
  p {
    font-size: 13px;
    color: var(--color-text-secondary);
    margin: 0 0 20px;
    line-height: 1.5;
  }
  .actions {
    display: flex;
    gap: 8px;
    justify-content: flex-end;
    flex-wrap: wrap;
  }
  button {
    padding: 7px 16px;
    font-size: 12px;
    border-radius: var(--radius-sm);
    border: 1px solid var(--color-border);
    cursor: pointer;
    background: var(--color-surface-alt);
    color: var(--color-text);
    transition: background 0.1s;
    white-space: nowrap;
  }
  button:hover {
    background: var(--color-row-hover);
    border-color: var(--color-accent);
  }
  button.primary {
    background: var(--color-accent);
    color: #fff;
    border-color: var(--color-accent);
  }
</style>
<div class="backdrop">
  <div class="dialog">
    <h3></h3>
    <p></p>
    <div class="actions"></div>
  </div>
</div>
`;

class ConfirmDialog extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
    this._resolve = null;
  }

  connectedCallback() {
    this.shadowRoot.querySelector('.backdrop').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) this._respond('Cancel');
    });
  }

  /**
   * Show the dialog with a title, message, and button labels.
   * Returns a Promise that resolves to the label of the clicked button.
   * @param {string} title
   * @param {string} message
   * @param {string[]} buttons - first button is primary
   * @returns {Promise<string>}
   */
  show(title, message, buttons = ['OK', 'Cancel']) {
    return new Promise((resolve) => {
      this._resolve = resolve;
      this.shadowRoot.querySelector('h3').textContent = title;
      this.shadowRoot.querySelector('p').textContent = message;

      const actionsEl = this.shadowRoot.querySelector('.actions');
      actionsEl.innerHTML = '';

      buttons.forEach((label, i) => {
        const btn = document.createElement('button');
        btn.textContent = label;
        if (i === 0) btn.className = 'primary';
        btn.addEventListener('click', () => this._respond(label));
        actionsEl.appendChild(btn);
      });

      this.classList.add('open');
    });
  }

  _respond(label) {
    this.classList.remove('open');
    if (this._resolve) {
      this._resolve(label);
      this._resolve = null;
    }
  }
}

customElements.define('confirm-dialog', ConfirmDialog);
