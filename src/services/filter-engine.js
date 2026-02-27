/**
 * Filter Engine — evaluates include/exclude rules against row data.
 *
 * Each rule has: { id, column, operator, value, mode }
 *   column   : header name to test
 *   operator : 'equals'|'contains'|'starts-with'|'ends-with'|'not-equals'|'is-empty'|'not-empty'|'regex'
 *   value    : comparison string (ignored for is-empty/not-empty)
 *   mode     : 'include' | 'exclude'
 */
export const FilterEngine = {

  /** All supported operators */
  OPERATORS: [
    { value: 'equals',      label: 'Equals' },
    { value: 'not-equals',  label: 'Does Not Equal' },
    { value: 'contains',    label: 'Contains' },
    { value: 'not-contains',label: 'Does Not Contain' },
    { value: 'starts-with', label: 'Starts With' },
    { value: 'ends-with',   label: 'Ends With' },
    { value: 'is-empty',    label: 'Is Empty' },
    { value: 'not-empty',   label: 'Is Not Empty' },
    { value: 'regex',       label: 'Regex Match' },
  ],

  /**
   * Test whether a single cell value matches an operator + comparison value.
   * @param {string} cellValue
   * @param {string} operator
   * @param {string} compareValue
   * @returns {boolean}
   */
  _test(cellValue, operator, compareValue) {
    const cell = cellValue || '';
    const cmp = compareValue || '';
    const cellLower = cell.toLowerCase();
    const cmpLower = cmp.toLowerCase();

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

  /**
   * Apply filter rules to an array of row indices.
   * Rules are evaluated in order:
   *   - 'include' rules: row must match at least one include rule (if any include rules exist)
   *   - 'exclude' rules: row must NOT match any exclude rule
   * If there are no include rules, all rows pass the include check.
   *
   * @param {number[]} indices - input row indices
   * @param {Object[]} rows - all rows
   * @param {Object[]} rules - filter rules
   * @returns {number[]} - filtered row indices
   */
  applyFilters(indices, rows, rules) {
    if (!rules || rules.length === 0) return indices;

    const activeRules = rules.filter(r => r.enabled !== false);
    if (activeRules.length === 0) return indices;

    const includeRules = activeRules.filter(r => r.mode === 'include');
    const excludeRules = activeRules.filter(r => r.mode === 'exclude');

    return indices.filter(rowIdx => {
      const row = rows[rowIdx];
      if (!row) return false;

      // Exclude check: if row matches ANY exclude rule, drop it
      for (const rule of excludeRules) {
        const val = row[rule.column] || '';
        if (this._test(val, rule.operator, rule.value)) {
          return false;
        }
      }

      // Include check: if there are include rules, row must match AT LEAST one
      if (includeRules.length > 0) {
        let matched = false;
        for (const rule of includeRules) {
          const val = row[rule.column] || '';
          if (this._test(val, rule.operator, rule.value)) {
            matched = true;
            break;
          }
        }
        if (!matched) return false;
      }

      return true;
    });
  }
};
