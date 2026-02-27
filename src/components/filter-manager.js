import { EventBus } from '../services/event-bus.js';
import { StateManager } from '../services/state-manager.js';
import { FilterEngine } from '../services/filter-engine.js';
import { Persistence } from '../services/persistence.js';
import { uid } from '../utils/dom-utils.js';

const template = document.createElement('template');
template.innerHTML = `
<style>
  :host {
    display: inline-block;
    position: relative;
  }

  /* ── Toggle button ────────────────────────────────── */
  .btn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 5px 10px;
    background: var(--color-surface-alt);
    color: var(--color-text);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    font-size: 12px;
    cursor: pointer;
    white-space: nowrap;
    transition: background 0.15s;
  }
  .btn:hover {
    background: var(--color-row-hover);
    border-color: var(--color-accent);
  }
  .btn.active {
    background: var(--color-accent);
    color: #fff;
    border-color: var(--color-accent);
  }
  .badge {
    display: none;
    background: var(--color-accent);
    color: #fff;
    font-size: 9px;
    font-weight: 700;
    padding: 0 5px;
    border-radius: 8px;
    line-height: 16px;
    min-width: 16px;
    text-align: center;
  }
  .badge.visible { display: inline-block; }

  /* ── Dropdown panel ───────────────────────────────── */
  .dropdown {
    display: none;
    position: absolute;
    top: 100%;
    left: 0;
    z-index: 100;
    width: 660px;
    max-height: 560px;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    box-shadow: var(--shadow-lg);
    overflow: hidden;
    flex-direction: column;
  }
  .dropdown.open { display: flex; }

  .tree-container {
    flex: 1;
    overflow-y: auto;
    padding: 10px;
    min-height: 60px;
  }

  /* ── Group node ───────────────────────────────────── */
  .group {
    border-left: 2px solid var(--color-accent);
    padding-left: 10px;
    margin-bottom: 4px;
  }
  .group.root-group {
    border-left: none;
    padding-left: 0;
  }
  .group.negate > .group-header {
    border-left-color: var(--color-danger, #e57373);
  }
  .group.negate {
    border-left-color: var(--color-danger, #e57373);
  }
  .group.disabled-node {
    opacity: 0.45;
  }

  .group-header {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 4px 0;
    flex-wrap: wrap;
  }
  .group-header select {
    padding: 3px 4px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: var(--color-surface-alt);
    color: var(--color-text);
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
  }
  .group-header select:focus {
    border-color: var(--color-accent);
    outline: none;
  }

  .not-toggle {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    font-size: 10px;
    font-weight: 700;
    padding: 2px 6px;
    border-radius: 3px;
    cursor: pointer;
    user-select: none;
    border: 1px solid transparent;
    background: transparent;
    color: var(--color-text-muted);
    transition: all 0.15s;
  }
  .not-toggle:hover {
    background: rgba(229,115,115,0.1);
    color: var(--color-danger, #e57373);
  }
  .not-toggle.active {
    background: rgba(229,115,115,0.15);
    color: var(--color-danger, #e57373);
    border-color: var(--color-danger, #e57373);
  }

  .group-actions {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    margin-left: auto;
  }
  .group-actions button, .rule .icon-btn {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 12px;
    padding: 2px 5px;
    color: var(--color-text-muted);
    border-radius: var(--radius-sm);
    transition: background 0.1s, color 0.1s;
  }
  .group-actions button:hover, .rule .icon-btn:hover {
    background: var(--color-surface-alt);
    color: var(--color-text);
  }
  .group-actions .delete-btn:hover, .rule .delete-btn:hover {
    color: var(--color-danger, #e57373);
  }

  .add-btn-sm {
    font-size: 10px !important;
    padding: 2px 7px !important;
    border: 1px solid var(--color-border) !important;
    background: var(--color-surface) !important;
    color: var(--color-text) !important;
  }
  .add-btn-sm:hover {
    border-color: var(--color-accent) !important;
    color: var(--color-accent) !important;
  }

  .group-children {
    padding-left: 4px;
  }

  /* ── Rule node ────────────────────────────────────── */
  .rule {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 3px 0;
    margin-bottom: 2px;
    font-size: 11px;
  }
  .rule.disabled-node {
    opacity: 0.45;
  }
  .rule select, .rule input[type="text"] {
    padding: 3px 5px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: var(--color-surface);
    color: var(--color-text);
    font-size: 11px;
    box-sizing: border-box;
  }
  .rule select:focus, .rule input[type="text"]:focus {
    border-color: var(--color-accent);
    outline: none;
  }
  .rule .col-select { width: 130px; }
  .rule .op-select  { width: 130px; }
  .rule .val-input  { flex: 1; min-width: 80px; font-family: var(--font-mono); font-size: 10px; }

  /* ── Footer ───────────────────────────────────────── */
  .dropdown-footer {
    padding: 6px 10px;
    border-top: 1px solid var(--color-border-light);
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
  }
  .dropdown-footer button {
    background: none;
    border: none;
    font-size: 11px;
    cursor: pointer;
    padding: 3px 8px;
  }
  .clear-btn {
    color: var(--color-danger, #e57373);
  }
  .clear-btn:hover { text-decoration: underline; }
  .enable-toggle-btn {
    color: var(--color-text-muted);
  }
  .enable-toggle-btn:hover { color: var(--color-text); }

  .empty {
    padding: 16px 12px;
    text-align: center;
    color: var(--color-text-muted);
    font-size: 12px;
    line-height: 1.5;
  }
</style>

<button class="btn" id="toggle">🔽 Filters <span class="badge"></span></button>
<div class="dropdown">
  <div class="tree-container" id="tree-container"></div>
  <div class="dropdown-footer" id="footer" style="display:none">
    <button class="enable-toggle-btn" id="toggle-all-btn" title="Enable / disable all filters">⏻ Toggle All</button>
    <button class="clear-btn" id="clear-all-btn">Clear All</button>
  </div>
</div>
`;

class FilterManager extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
    this._isOpen = false;
  }

  connectedCallback() {
    this._toggleBtn   = this.shadowRoot.getElementById('toggle');
    this._badge       = this.shadowRoot.querySelector('.badge');
    this._dropdown    = this.shadowRoot.querySelector('.dropdown');
    this._treeCont    = this.shadowRoot.getElementById('tree-container');
    this._footer      = this.shadowRoot.getElementById('footer');
    this._clearAllBtn = this.shadowRoot.getElementById('clear-all-btn');
    this._toggleAllBtn = this.shadowRoot.getElementById('toggle-all-btn');

    // Toggle dropdown
    this._toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._isOpen = !this._isOpen;
      this._dropdown.classList.toggle('open', this._isOpen);
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (this._isOpen && !this.contains(e.target) && !this.shadowRoot.contains(e.composedPath()[0])) {
        this._isOpen = false;
        this._dropdown.classList.remove('open');
      }
    });

    this._clearAllBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      StateManager.setFilterTree(FilterEngine.createRootGroup());
      Persistence.saveFilters(StateManager.filterTree);
    });

    this._toggleAllBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const tree = StateManager.filterTree;
      tree.enabled = !tree.enabled;
      StateManager.setFilterTree(tree);
      Persistence.saveFilters(StateManager.filterTree);
    });

    EventBus.on('filters-changed', () => this._render());
    EventBus.on('file-loaded', () => this._render());

    this._render();
  }

  /* ── Render ──────────────────────────────────────── */

  _render() {
    const tree = StateManager.filterTree;
    const activeCount = FilterEngine.countActiveRules(tree);

    // Badge
    if (activeCount > 0 && tree.enabled !== false) {
      this._badge.textContent = activeCount;
      this._badge.classList.add('visible');
      this._toggleBtn.classList.add('active');
    } else {
      this._badge.classList.remove('visible');
      this._toggleBtn.classList.remove('active');
    }

    // Footer
    const hasChildren = tree.children && tree.children.length > 0;
    this._footer.style.display = hasChildren ? '' : 'none';
    this._toggleAllBtn.textContent = tree.enabled === false ? '⏻ Enable All' : '⏻ Disable All';

    // Tree
    this._treeCont.innerHTML = '';
    if (!hasChildren) {
      this._treeCont.innerHTML = '<div class="empty">No filter rules.<br>Click <b>+ Rule</b> to add one, or right-click a row # to filter by value.</div>';
      // Add a quick "add first rule" button area
      const rootControls = this._buildGroupHeader(tree, true);
      this._treeCont.appendChild(rootControls);
      return;
    }

    const groupEl = this._buildGroup(tree, true);
    this._treeCont.appendChild(groupEl);
  }

  /* ── Build group DOM ─────────────────────────────── */

  _buildGroup(group, isRoot = false) {
    const div = document.createElement('div');
    div.className = 'group' + (isRoot ? ' root-group' : '') + (group.negate ? ' negate' : '') + (group.enabled === false ? ' disabled-node' : '');
    div.dataset.id = group.id;

    // Header
    const header = this._buildGroupHeader(group, isRoot);
    div.appendChild(header);

    // Children
    const childrenDiv = document.createElement('div');
    childrenDiv.className = 'group-children';
    for (const child of (group.children || [])) {
      if (child.type === 'group') {
        childrenDiv.appendChild(this._buildGroup(child, false));
      } else if (child.type === 'rule') {
        childrenDiv.appendChild(this._buildRule(child));
      }
    }
    div.appendChild(childrenDiv);

    return div;
  }

  _buildGroupHeader(group, isRoot) {
    const header = document.createElement('div');
    header.className = 'group-header';

    // NOT toggle
    const notBtn = document.createElement('button');
    notBtn.className = 'not-toggle' + (group.negate ? ' active' : '');
    notBtn.textContent = 'NOT';
    notBtn.title = group.negate ? 'Remove NOT (inversion)' : 'Negate this group (NOT)';
    notBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      StateManager.updateFilterNode(group.id, { negate: !group.negate });
      Persistence.saveFilters(StateManager.filterTree);
    });
    header.appendChild(notBtn);

    // Combinator select
    const combSel = document.createElement('select');
    combSel.title = 'Logical combinator for this group';
    for (const c of FilterEngine.COMBINATORS) {
      const opt = document.createElement('option');
      opt.value = c.value;
      opt.textContent = c.label;
      if (c.value === group.combinator) opt.selected = true;
      combSel.appendChild(opt);
    }
    combSel.addEventListener('change', (e) => {
      e.stopPropagation();
      StateManager.updateFilterNode(group.id, { combinator: combSel.value });
      Persistence.saveFilters(StateManager.filterTree);
    });
    header.appendChild(combSel);

    // + Rule
    const addRuleBtn = document.createElement('button');
    addRuleBtn.className = 'add-btn-sm';
    addRuleBtn.textContent = '+ Rule';
    addRuleBtn.title = 'Add a filter rule to this group';
    addRuleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const defaultCol = StateManager.headers[0] || '';
      const rule = FilterEngine.createRule(defaultCol, 'contains', '');
      StateManager.addFilterNode(rule, group.id);
      Persistence.saveFilters(StateManager.filterTree);
    });
    header.appendChild(addRuleBtn);

    // + Group
    const addGroupBtn = document.createElement('button');
    addGroupBtn.className = 'add-btn-sm';
    addGroupBtn.textContent = '+ Group';
    addGroupBtn.title = 'Add a nested group';
    addGroupBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const newGroup = FilterEngine.createGroup('OR');
      StateManager.addFilterNode(newGroup, group.id);
      Persistence.saveFilters(StateManager.filterTree);
    });
    header.appendChild(addGroupBtn);

    // Spacer
    const actions = document.createElement('span');
    actions.className = 'group-actions';

    if (!isRoot) {
      // Enable/disable
      const toggleBtn = document.createElement('button');
      toggleBtn.textContent = group.enabled === false ? '○' : '●';
      toggleBtn.title = group.enabled === false ? 'Enable group' : 'Disable group';
      toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        StateManager.updateFilterNode(group.id, { enabled: !(group.enabled !== false) });
        Persistence.saveFilters(StateManager.filterTree);
      });
      actions.appendChild(toggleBtn);

      // Delete
      const delBtn = document.createElement('button');
      delBtn.className = 'delete-btn';
      delBtn.textContent = '✕';
      delBtn.title = 'Remove this group';
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        StateManager.removeFilterNode(group.id);
        Persistence.saveFilters(StateManager.filterTree);
      });
      actions.appendChild(delBtn);
    }

    header.appendChild(actions);
    return header;
  }

  /* ── Build rule DOM ──────────────────────────────── */

  _buildRule(rule) {
    const div = document.createElement('div');
    div.className = 'rule' + (rule.enabled === false ? ' disabled-node' : '');
    div.dataset.id = rule.id;

    // Column select
    const colSel = document.createElement('select');
    colSel.className = 'col-select';
    colSel.title = 'Column';
    const emptyOpt = document.createElement('option');
    emptyOpt.value = '';
    emptyOpt.textContent = 'Column…';
    colSel.appendChild(emptyOpt);
    for (const h of StateManager.headers) {
      const opt = document.createElement('option');
      opt.value = h;
      opt.textContent = h;
      if (h === rule.column) opt.selected = true;
      colSel.appendChild(opt);
    }
    colSel.addEventListener('change', () => {
      StateManager.updateFilterNode(rule.id, { column: colSel.value });
      Persistence.saveFilters(StateManager.filterTree);
    });
    div.appendChild(colSel);

    // Operator select
    const opSel = document.createElement('select');
    opSel.className = 'op-select';
    opSel.title = 'Operator';
    for (const op of FilterEngine.OPERATORS) {
      const opt = document.createElement('option');
      opt.value = op.value;
      opt.textContent = op.label;
      if (op.value === rule.operator) opt.selected = true;
      opSel.appendChild(opt);
    }
    opSel.addEventListener('change', () => {
      StateManager.updateFilterNode(rule.id, { operator: opSel.value });
      Persistence.saveFilters(StateManager.filterTree);
      // Toggle value input visibility
      const noVal = opSel.value === 'is-empty' || opSel.value === 'not-empty';
      valInput.style.display = noVal ? 'none' : '';
    });
    div.appendChild(opSel);

    // Value input
    const noVal = rule.operator === 'is-empty' || rule.operator === 'not-empty';
    const valInput = document.createElement('input');
    valInput.type = 'text';
    valInput.className = 'val-input';
    valInput.placeholder = 'Value…';
    valInput.value = rule.value || '';
    valInput.style.display = noVal ? 'none' : '';
    let _debounce = null;
    valInput.addEventListener('input', () => {
      clearTimeout(_debounce);
      _debounce = setTimeout(() => {
        StateManager.updateFilterNode(rule.id, { value: valInput.value });
        Persistence.saveFilters(StateManager.filterTree);
      }, 300);
    });
    valInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        clearTimeout(_debounce);
        StateManager.updateFilterNode(rule.id, { value: valInput.value });
        Persistence.saveFilters(StateManager.filterTree);
      }
    });
    div.appendChild(valInput);

    // Toggle enabled
    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'icon-btn';
    toggleBtn.textContent = rule.enabled === false ? '○' : '●';
    toggleBtn.title = rule.enabled === false ? 'Enable rule' : 'Disable rule';
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      StateManager.updateFilterNode(rule.id, { enabled: !(rule.enabled !== false) });
      Persistence.saveFilters(StateManager.filterTree);
    });
    div.appendChild(toggleBtn);

    // Delete
    const delBtn = document.createElement('button');
    delBtn.className = 'icon-btn delete-btn';
    delBtn.textContent = '✕';
    delBtn.title = 'Remove rule';
    delBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      StateManager.removeFilterNode(rule.id);
      Persistence.saveFilters(StateManager.filterTree);
    });
    div.appendChild(delBtn);

    return div;
  }
}

customElements.define('filter-manager', FilterManager);
