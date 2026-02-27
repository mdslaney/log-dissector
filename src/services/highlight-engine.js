/**
 * Highlight engine — apply literal/regex rules and return match ranges.
 */
export const HighlightEngine = {
  /**
   * Get highlight ranges for a text string given highlight rules.
   * @param {string} text
   * @param {Array<{id:string, pattern:string, type:string, color:string}>} rules
   * @returns {Array<{start:number, end:number, color:string}>}
   */
  getHighlights(text, rules) {
    if (!text || !rules || rules.length === 0) return [];

    const allRanges = [];

    for (const rule of rules) {
      if (!rule.pattern) continue;

      if (rule.type === 'regex') {
        try {
          const re = new RegExp(rule.pattern, 'gi');
          let match;
          while ((match = re.exec(text)) !== null) {
            if (match[0].length === 0) { re.lastIndex++; continue; }
            allRanges.push({ start: match.index, end: match.index + match[0].length, color: rule.color });
          }
        } catch {
          // Invalid regex, skip
        }
      } else {
        // Literal (case-insensitive)
        const lower = text.toLowerCase();
        const needle = rule.pattern.toLowerCase();
        if (!needle) continue;
        let pos = 0;
        while ((pos = lower.indexOf(needle, pos)) !== -1) {
          allRanges.push({ start: pos, end: pos + needle.length, color: rule.color });
          pos += needle.length;
        }
      }
    }

    // Sort by start position; later rules override on overlap (they come after in array)
    allRanges.sort((a, b) => a.start - b.start || a.end - b.end);
    return allRanges;
  },

  /**
   * Apply highlights to text and return HTML with <mark> elements.
   * @param {string} text
   * @param {Array<{start:number, end:number, color:string}>} ranges
   * @returns {string} HTML
   */
  applyHighlights(text, ranges) {
    if (!ranges || ranges.length === 0) return this._escapeHtml(text);

    // Merge overlapping ranges — later rules win for color
    const merged = this._mergeRanges(ranges, text.length);
    let html = '';
    let pos = 0;

    for (const r of merged) {
      if (r.start > pos) {
        html += this._escapeHtml(text.substring(pos, r.start));
      }
      html += `<mark style="background:${r.color};color:inherit;border-radius:2px;padding:0 1px">${this._escapeHtml(text.substring(r.start, r.end))}</mark>`;
      pos = r.end;
    }

    if (pos < text.length) {
      html += this._escapeHtml(text.substring(pos));
    }

    return html;
  },

  /**
   * Check if text matches any rule.
   * @param {string} text
   * @param {Array} rules
   * @returns {boolean}
   */
  hasMatch(text, rules) {
    return this.getHighlights(text, rules).length > 0;
  },

  _mergeRanges(ranges, textLen) {
    if (ranges.length === 0) return [];
    // Create a color array where later ranges override earlier ones
    const colors = new Array(textLen).fill(null);
    for (const r of ranges) {
      for (let i = r.start; i < r.end && i < textLen; i++) {
        colors[i] = r.color;
      }
    }
    // Build merged ranges from color array
    const merged = [];
    let i = 0;
    while (i < textLen) {
      if (colors[i]) {
        const start = i;
        const color = colors[i];
        while (i < textLen && colors[i] === color) i++;
        merged.push({ start, end: i, color });
      } else {
        i++;
      }
    }
    return merged;
  },

  _escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
};
