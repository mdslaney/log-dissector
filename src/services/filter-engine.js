/**
 * Filter Engine — evaluates a tree-structured filter against row data.
 *
 * The filter tree is a recursive structure of groups and rules:
 *
 *   Group: { id, type:'group', combinator:'AND'|'OR'|'XOR', negate:boolean, children:[], enabled }
 *   Rule:  { id, type:'rule', column, operator, value, enabled }
 *
 * Groups combine their children using the combinator. The `negate` flag inverts
 * the group result, enabling NOT logic.
 *
 * Example:
 *   AND (root)
 *   ├─ rule: _time contains "12:00"
 *   ├─ OR group
 *   │  ├─ rule: _raw contains "ERROR"
 *   │  └─ rule: _raw contains "WARN"
 *   └─ NOT-AND group  (negate=true)
 *      └─ rule: source equals "healthcheck"
 */

let _uidCounter = 0;
function _uid() {
  return 'f' + (++_uidCounter) + '_' + Math.random().toString(36).slice(2, 8);
}

export const FilterEngine = {

  /* ── Operators ─────────────────────────────────────────────── */

  OPERATORS: [
    { value: 'equals',       label: 'Equals' },
    { value: 'not-equals',   label: 'Does Not Equal' },
    { value: 'contains',     label: 'Contains' },
    { value: 'not-contains', label: 'Does Not Contain' },
    { value: 'starts-with',  label: 'Starts With' },
    { value: 'ends-with',    label: 'Ends With' },
    { value: 'is-empty',     label: 'Is Empty' },
    { value: 'not-empty',    label: 'Is Not Empty' },
    { value: 'regex',        label: 'Regex Match' },
  ],

  /* ── Combinators ───────────────────────────────────────────── */

  COMBINATORS: [
    { value: 'AND', label: 'AND', desc: 'All conditions must match' },
    { value: 'OR',  label: 'OR',  desc: 'At least one condition must match' },
    { value: 'XOR', label: 'XOR', desc: 'Exactly one condition must match' },
  ],

  /* ── Cell-level test ───────────────────────────────────────── */

  /**
   * Test a single cell value against an operator and comparison value.
   */
  _test(cellValue, operator, compareValue) {
    const cell = cellValue || '';
    const cmp  = compareValue || '';
    const cellLower = cell.toLowerCase();
    const cmpLower  = cmp.toLowerCase();

    switch (operator) {
      case 'equals':       return cellLower === cmpLower;
      case 'not-equals':   return cellLower !== cmpLower;
      case 'contains':     return cellLower.includes(cmpLower);
      case 'not-contains': return !cellLower.includes(cmpLower);
      case 'starts-with':  return cellLower.startsWith(cmpLower);
      case 'ends-with':    return cellLower.endsWith(cmpLower);
      case 'is-empty':     return cell.trim() === '';
      case 'not-empty':    return cell.trim() !== '';
      case 'regex':
        try { return new RegExp(cmp, 'i').test(cell); }
        catch { return false; }
      default: return false;
    }
  },

  /* ── Tree evaluation ───────────────────────────────────────── */

  /**
   * Evaluate a single node (rule or group) against one row object.
   * Disabled nodes always return true (pass-through).
   */
  _evaluateNode(node, row) {
    if (!node || node.enabled === false) return true;

    if (node.type === 'rule') {
      const val = row[node.column] || '';
      return this._test(val, node.operator, node.value);
    }

    if (node.type === 'group') {
      const active = (node.children || []).filter(c => c.enabled !== false);
      if (active.length === 0) return true;           // empty group = pass

      let result;
      switch (node.combinator) {
        case 'AND':
          result = active.every(c => this._evaluateNode(c, row));
          break;
        case 'OR':
          result = active.some(c => this._evaluateNode(c, row));
          break;
        case 'XOR': {
          let trueCount = 0;
          for (const c of active) {
            if (this._evaluateNode(c, row)) trueCount++;
          }
          result = trueCount === 1;
          break;
        }
        default:
          result = true;
      }
      return node.negate ? !result : result;
    }

    return true;
  },

  /**
   * Apply the filter tree to an array of row indices.
   *
   * @param {number[]} indices  – input row indices
   * @param {Object[]} rows     – full row array
   * @param {Object}   filterTree – root group node
   * @returns {number[]}
   */
  applyFilters(indices, rows, filterTree) {
    if (!filterTree || filterTree.type !== 'group') return indices;
    if (filterTree.enabled === false) return indices;
    const active = (filterTree.children || []).filter(c => c.enabled !== false);
    if (active.length === 0) return indices;

    return indices.filter(i => {
      const row = rows[i];
      return row ? this._evaluateNode(filterTree, row) : false;
    });
  },

  /* ── Factory helpers ───────────────────────────────────────── */

  /** Create the default empty root group. */
  createRootGroup() {
    return { id: 'root', type: 'group', combinator: 'AND', negate: false, children: [], enabled: true };
  },

  /** Create a new child group. */
  createGroup(combinator = 'AND') {
    return { id: _uid(), type: 'group', combinator, negate: false, children: [], enabled: true };
  },

  /** Create a new rule. */
  createRule(column = '', operator = 'contains', value = '') {
    return { id: _uid(), type: 'rule', column, operator, value, enabled: true };
  },

  /* ── Tree traversal / mutation helpers ─────────────────────── */

  /** Deep-find a node by id. Returns null if not found. */
  findNode(tree, id) {
    if (!tree) return null;
    if (tree.id === id) return tree;
    if (tree.children) {
      for (const child of tree.children) {
        const found = this.findNode(child, id);
        if (found) return found;
      }
    }
    return null;
  },

  /** Find the parent group of a node with given id. Returns null for root. */
  findParent(tree, id) {
    if (!tree || !tree.children) return null;
    for (const child of tree.children) {
      if (child.id === id) return tree;
      const found = this.findParent(child, id);
      if (found) return found;
    }
    return null;
  },

  /** Remove a node by id from the tree. Returns true if removed. */
  removeNode(tree, id) {
    if (!tree || !tree.children) return false;
    const idx = tree.children.findIndex(c => c.id === id);
    if (idx !== -1) {
      tree.children.splice(idx, 1);
      return true;
    }
    for (const child of tree.children) {
      if (this.removeNode(child, id)) return true;
    }
    return false;
  },

  /** Update properties of a node by id. */
  updateNode(tree, id, updates) {
    const node = this.findNode(tree, id);
    if (node) Object.assign(node, updates);
    return !!node;
  },

  /** Add a child to a group identified by groupId. */
  addChild(tree, groupId, child) {
    const parent = this.findNode(tree, groupId);
    if (parent && parent.type === 'group') {
      parent.children.push(child);
      return true;
    }
    return false;
  },

  /** Count enabled rules (recursively) in the tree. */
  countActiveRules(node) {
    if (!node || node.enabled === false) return 0;
    if (node.type === 'rule') return 1;
    if (node.type === 'group') {
      return (node.children || []).reduce((sum, c) => sum + this.countActiveRules(c), 0);
    }
    return 0;
  },

  /** Deep clone the tree (JSON round-trip). */
  cloneTree(tree) {
    return JSON.parse(JSON.stringify(tree));
  },

  /* ── Migration from old flat rules ─────────────────────────── */

  /**
   * Convert legacy flat rules (array of {id, column, operator, value, mode, enabled})
   * into the new tree format.
   */
  migrateFromFlatRules(rules) {
    const root = this.createRootGroup();
    if (!Array.isArray(rules) || rules.length === 0) return root;

    const includes = rules.filter(r => r.mode === 'include');
    const excludes = rules.filter(r => r.mode === 'exclude');

    // Old include rules were OR'd together
    if (includes.length === 1) {
      root.children.push({
        id: includes[0].id || _uid(), type: 'rule',
        column: includes[0].column, operator: includes[0].operator,
        value: includes[0].value, enabled: includes[0].enabled !== false
      });
    } else if (includes.length > 1) {
      const orGroup = this.createGroup('OR');
      for (const r of includes) {
        orGroup.children.push({
          id: r.id || _uid(), type: 'rule',
          column: r.column, operator: r.operator,
          value: r.value, enabled: r.enabled !== false
        });
      }
      root.children.push(orGroup);
    }

    // Old exclude rules each become NOT(rule)
    for (const r of excludes) {
      const notGroup = this.createGroup('AND');
      notGroup.negate = true;
      notGroup.children.push({
        id: r.id || _uid(), type: 'rule',
        column: r.column, operator: r.operator,
        value: r.value, enabled: r.enabled !== false
      });
      root.children.push(notGroup);
    }

    return root;
  },
};
