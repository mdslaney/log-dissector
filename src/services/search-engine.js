import { StateManager } from './state-manager.js';

/**
 * Fuzzy search engine — case-insensitive subsequence matching.
 */
export const SearchEngine = {
  /**
   * Filter rows by fuzzy query. Returns array of matching original row indices,
   * sorted by match quality.
   * @param {string} query
   * @param {Object[]} rows
   * @returns {number[]}
   */
  fuzzyFilter(query, rows) {
    if (!query || query.trim() === '') {
      return rows.map((_, i) => i);
    }

    const q = query.toLowerCase();
    const results = [];

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      // Concatenate visible column values
      let text = '';
      for (const col of StateManager.visibleColumns) {
        const val = row[col];
        if (val) text += val + ' ';
      }
      // Also check all columns for broader matching
      if (!text.trim()) {
        text = Object.values(row).filter(Boolean).join(' ');
      }

      const score = this._fuzzyScore(q, text.toLowerCase());
      if (score >= 0) {
        results.push({ index: i, score });
      }
    }

    // Sort by best score (lowest = best)
    results.sort((a, b) => a.score - b.score);
    return results.map(r => r.index);
  },

  /**
   * Returns a score >= 0 if query is a subsequence of text, -1 otherwise.
   * Lower score = better match (fewer gaps).
   * @param {string} query - lowercased
   * @param {string} text - lowercased
   * @returns {number}
   */
  _fuzzyScore(query, text) {
    let qi = 0;
    let gaps = 0;
    let lastMatchPos = -1;

    for (let ti = 0; ti < text.length && qi < query.length; ti++) {
      if (text[ti] === query[qi]) {
        if (lastMatchPos >= 0) {
          gaps += ti - lastMatchPos - 1;
        }
        lastMatchPos = ti;
        qi++;
      }
    }

    // All query chars must be matched
    if (qi < query.length) return -1;

    // Bonus for exact substring match
    if (text.includes(query)) return 0;

    return gaps + 1;
  }
};
