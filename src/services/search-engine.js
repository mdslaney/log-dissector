import { StateManager } from './state-manager.js';

/**
 * Search engine — literal substring or /regex/flags matching across all columns.
 */
export const SearchEngine = {
  /**
   * Parse a query string. If it looks like /pattern/flags, treat as regex.
   * Otherwise treat as a case-insensitive literal substring.
   * @param {string} query
   * @returns {{ regex: RegExp|null, literal: string }}
   */
  _parseQuery(query) {
    const m = query.match(/^\/(.+)\/([gimsuy]*)$/);
    if (m) {
      try {
        // Always add case-insensitive unless user explicitly provided flags
        return { regex: new RegExp(m[1], m[2] || 'i'), literal: '' };
      } catch {
        // Invalid regex — fall through to literal
      }
    }
    return { regex: null, literal: query.toLowerCase() };
  },

  /**
   * Filter rows by literal substring or regex. Returns matching original row
   * indices in their original order.
   * @param {string} query
   * @param {Object[]} rows
   * @returns {number[]}
   */
  filter(query, rows) {
    if (!query || query.trim() === '') {
      return rows.map((_, i) => i);
    }

    const { regex, literal } = this._parseQuery(query.trim());
    const results = [];
    const headers = StateManager.headers;

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      let matched = false;

      for (const col of headers) {
        const val = row[col];
        if (!val) continue;

        if (regex) {
          regex.lastIndex = 0;
          if (regex.test(val)) { matched = true; break; }
        } else {
          if (val.toLowerCase().includes(literal)) { matched = true; break; }
        }
      }

      if (matched) results.push(i);
    }

    return results;
  }
};
