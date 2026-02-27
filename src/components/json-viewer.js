/**
 * <json-viewer> — collapsible tree view for JSON data.
 * Set the .data property with a parsed JS object.
 */
import { escapeHtml } from '../utils/dom-utils.js';

const styles = `
<style>
  :host {
    display: block;
    font-family: var(--font-mono);
    font-size: 12px;
    line-height: 1.6;
  }
  .tree-node {
    padding-left: 16px;
  }
  .tree-root {
    padding-left: 0;
  }
  .key {
    color: var(--json-key);
    font-weight: 500;
  }
  .string { color: var(--json-string); }
  .number { color: var(--json-number); }
  .boolean { color: var(--json-bool); }
  .null { color: var(--json-null); }
  .bracket { color: var(--json-bracket); }
  .toggle {
    cursor: pointer;
    user-select: none;
    display: inline-block;
    width: 16px;
    text-align: center;
    color: var(--color-text-muted);
  }
  .toggle:hover {
    color: var(--color-accent);
  }
  .entry {
    display: flex;
    align-items: flex-start;
    gap: 2px;
  }
  .children {
    overflow: hidden;
  }
  .children.collapsed {
    display: none;
  }
  .copy-btn {
    font-size: 10px;
    cursor: pointer;
    opacity: 0;
    background: none;
    border: none;
    color: var(--color-text-muted);
    padding: 0 4px;
    transition: opacity 0.15s;
  }
  .entry:hover .copy-btn {
    opacity: 0.6;
  }
  .copy-btn:hover {
    opacity: 1 !important;
    color: var(--color-accent);
  }
</style>
`;

class JsonViewer extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._data = null;
  }

  set data(val) {
    this._data = val;
    this._render();
  }

  get data() {
    return this._data;
  }

  _render() {
    this.shadowRoot.innerHTML = styles + '<div class="tree-root"></div>';
    const root = this.shadowRoot.querySelector('.tree-root');
    root.appendChild(this._buildNode(this._data, '', 0));
  }

  _buildNode(value, key, depth) {
    const frag = document.createDocumentFragment();

    if (value === null) {
      frag.appendChild(this._primitiveLine(key, 'null', 'null'));
    } else if (typeof value === 'object') {
      const isArray = Array.isArray(value);
      const entries = isArray ? value.map((v, i) => [i, v]) : Object.entries(value);
      const collapsed = depth > 1;

      const container = document.createElement('div');
      container.className = 'tree-node';

      // Toggle line
      const entry = document.createElement('div');
      entry.className = 'entry';

      const toggle = document.createElement('span');
      toggle.className = 'toggle';
      toggle.textContent = collapsed ? '▶' : '▼';

      const keySpan = key !== '' ? `<span class="key">${escapeHtml(String(key))}</span>: ` : '';
      const bracketOpen = isArray ? '[' : '{';
      const info = document.createElement('span');
      info.innerHTML = `${keySpan}<span class="bracket">${bracketOpen}</span> <span style="color:var(--color-text-muted);font-size:10px">${entries.length} items</span>`;

      entry.appendChild(toggle);
      entry.appendChild(info);
      container.appendChild(entry);

      // Children
      const children = document.createElement('div');
      children.className = 'children' + (collapsed ? ' collapsed' : '');

      for (const [k, v] of entries) {
        children.appendChild(this._buildNode(v, k, depth + 1));
      }

      // Close bracket
      const closeLine = document.createElement('div');
      closeLine.className = 'entry';
      closeLine.innerHTML = `<span class="toggle"> </span><span class="bracket">${isArray ? ']' : '}'}</span>`;
      children.appendChild(closeLine);

      container.appendChild(children);

      toggle.addEventListener('click', () => {
        const isCollapsed = children.classList.toggle('collapsed');
        toggle.textContent = isCollapsed ? '▶' : '▼';
      });

      frag.appendChild(container);
    } else {
      const type = typeof value === 'number' ? 'number'
        : typeof value === 'boolean' ? 'boolean'
        : 'string';
      frag.appendChild(this._primitiveLine(key, value, type));
    }

    return frag;
  }

  _primitiveLine(key, value, type) {
    const div = document.createElement('div');
    div.className = 'entry tree-node';

    const toggle = document.createElement('span');
    toggle.className = 'toggle';
    toggle.textContent = ' ';

    const content = document.createElement('span');
    const keyHtml = key !== '' ? `<span class="key">${escapeHtml(String(key))}</span>: ` : '';
    const valStr = type === 'string' ? `"${escapeHtml(String(value))}"` : escapeHtml(String(value));
    content.innerHTML = `${keyHtml}<span class="${type}">${valStr}</span>`;

    const copyBtn = document.createElement('button');
    copyBtn.className = 'copy-btn';
    copyBtn.textContent = '📋';
    copyBtn.title = 'Copy value';
    copyBtn.addEventListener('click', () => {
      navigator.clipboard.writeText(String(value));
    });

    div.appendChild(toggle);
    div.appendChild(content);
    div.appendChild(copyBtn);
    return div;
  }
}

customElements.define('json-viewer', JsonViewer);
