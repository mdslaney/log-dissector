/**
 * JSON detection, extraction, and utility functions.
 */

/**
 * Parse a key=value map string into an object.
 * Format: {Key1=Value1, Key2=Value2, ...}
 * Keys must be alphanumeric (with hyphens, underscores, dots).
 * Values can contain newlines, equals signs, etc.
 * @param {string} text
 * @returns {Object|null}
 */
export function parseKeyValueMap(text) {
  if (!text || typeof text !== 'string') return null;
  const trimmed = text.trim();
  if (!trimmed.startsWith('{') || !trimmed.endsWith('}')) return null;

  const inner = trimmed.slice(1, -1).trim();
  if (!inner) return null;

  // Must contain at least one Key=Value pattern
  if (!/[A-Za-z][A-Za-z0-9_.-]*=/.test(inner)) return null;

  const result = {};
  // Split on ", KeyName=" boundaries — comma+whitespace before an identifier followed by =
  const parts = inner.split(/,\s+(?=[A-Za-z][A-Za-z0-9_.-]*=)/);

  let validPairs = 0;
  for (const part of parts) {
    const eqIndex = part.indexOf('=');
    if (eqIndex < 0) continue;
    const key = part.substring(0, eqIndex).trim();
    const value = part.substring(eqIndex + 1);
    if (/^[A-Za-z][A-Za-z0-9_.-]*$/.test(key)) {
      result[key] = value;
      validPairs++;
    }
  }

  // Need at least 2 key-value pairs to consider it a map
  return validPairs >= 2 ? result : null;
}

/**
 * Scan text for {key=value} maps using simple brace counting (no JSON string tracking).
 * Used as a second pass after JSON extraction.
 * @param {string} text
 * @returns {Array<{type: string, content: string, parsed?: any}>}
 */
function findMapsInText(text) {
  if (!text || typeof text !== 'string' || !text.includes('{')) {
    return [{ type: 'text', content: text }];
  }

  const segments = [];
  let i = 0;
  let textStart = 0;

  while (i < text.length) {
    if (text[i] === '{') {
      let depth = 1;
      let j = i + 1;
      while (j < text.length && depth > 0) {
        if (text[j] === '{') depth++;
        else if (text[j] === '}') depth--;
        j++;
      }
      if (depth === 0) {
        const candidate = text.substring(i, j);
        const parsed = parseKeyValueMap(candidate);
        if (parsed) {
          if (textStart < i) {
            const before = text.substring(textStart, i);
            if (before.trim()) segments.push({ type: 'text', content: before });
          }
          segments.push({ type: 'map', content: candidate, parsed });
          textStart = j;
          i = j;
          continue;
        }
      }
    }
    i++;
  }

  if (textStart < text.length) {
    const remaining = text.substring(textStart);
    if (remaining.trim()) segments.push({ type: 'text', content: remaining });
  }

  return segments.length > 0 ? segments : [{ type: 'text', content: text }];
}

/**
 * Extract all JSON objects, key=value maps, and surrounding text from a string.
 * Returns ordered segments: { type: 'text'|'json'|'map', content: string, parsed?: object }
 *
 * Handles strings like:
 * "Some text {"a":"1"} more text {"b":"2"} end"
 * "Some text {Key=val, Key2=val2} end"
 *
 * @param {string} text
 * @returns {Array<{type: string, content: string, parsed?: any}>}
 */
export function extractAllJSON(text) {
  if (!text || typeof text !== 'string') return [{ type: 'text', content: text || '' }];

  const segments = [];
  let i = 0;
  let textStart = 0;

  while (i < text.length) {
    if (text[i] === '{' || text[i] === '[') {
      const openChar = text[i];
      const closeChar = openChar === '{' ? '}' : ']';
      const jsonStart = i;

      // Try to find the matching close bracket using brace counting
      let depth = 0;
      let inString = false;
      let escaped = false;
      let j = i;

      while (j < text.length) {
        const ch = text[j];

        if (escaped) {
          escaped = false;
          j++;
          continue;
        }

        if (ch === '\\' && inString) {
          escaped = true;
          j++;
          continue;
        }

        if (ch === '"') {
          inString = !inString;
          j++;
          continue;
        }

        if (!inString) {
          if (ch === '{' || ch === '[') depth++;
          else if (ch === '}' || ch === ']') {
            depth--;
            if (depth === 0) {
              // Try to parse this candidate
              const candidate = text.substring(jsonStart, j + 1);
              try {
                const parsed = JSON.parse(candidate);
                // It's valid JSON
                if (textStart < jsonStart) {
                  const textContent = text.substring(textStart, jsonStart);
                  if (textContent.trim()) {
                    segments.push({ type: 'text', content: textContent });
                  }
                }
                segments.push({ type: 'json', content: candidate, parsed });
                textStart = j + 1;
                i = j + 1;
                break;
              } catch {
                // Not valid JSON — try as key=value map
                const mapParsed = parseKeyValueMap(candidate);
                if (mapParsed) {
                  if (textStart < jsonStart) {
                    const textContent = text.substring(textStart, jsonStart);
                    if (textContent.trim()) {
                      segments.push({ type: 'text', content: textContent });
                    }
                  }
                  segments.push({ type: 'map', content: candidate, parsed: mapParsed });
                  textStart = j + 1;
                  i = j + 1;
                  break;
                }
                // Not valid map either, treat opener as regular text
                i = jsonStart + 1;
                break;
              }
            }
          }
        }
        j++;
      }

      if (j >= text.length && depth !== 0) {
        // Didn't find match, advance past the opener
        i = jsonStart + 1;
      }
    } else {
      i++;
    }
  }

  // Remaining text
  if (textStart < text.length) {
    const remaining = text.substring(textStart);
    if (remaining.trim()) {
      segments.push({ type: 'text', content: remaining });
    }
  }

  // If no JSON found, return original text as single segment
  if (segments.length === 0) {
    return findMapsInText(text);
  }

  // Second pass: scan remaining text segments for key=value maps
  // that the JSON brace scanner may have missed (e.g. due to " tracking)
  const finalSegments = [];
  for (const seg of segments) {
    if (seg.type === 'text') {
      finalSegments.push(...findMapsInText(seg.content));
    } else {
      finalSegments.push(seg);
    }
  }

  return finalSegments;
}

/**
 * Quick check if text might contain JSON.
 */
export function detectJSON(text) {
  if (!text || typeof text !== 'string') return false;
  return text.includes('{') && text.includes('}');
}

/**
 * Classify a parsed JSON value.
 * @param {any} parsed
 * @returns {'flat-object'|'nested-object'|'array'|'primitive'}
 */
export function classifyJSON(parsed) {
  if (parsed === null || parsed === undefined) return 'primitive';
  if (Array.isArray(parsed)) return 'array';
  if (typeof parsed !== 'object') return 'primitive';

  // Check if any value is an object or array
  for (const val of Object.values(parsed)) {
    if (val !== null && typeof val === 'object') {
      return 'nested-object';
    }
  }
  return 'flat-object';
}

/**
 * Recursively extract a value from an object using a dotted key path.
 * e.g., extractKey(obj, "kubernetes.pod_name")
 * @param {any} obj
 * @param {string} keyPath
 * @returns {any}
 */
export function extractKey(obj, keyPath) {
  if (!obj || typeof obj !== 'object') return undefined;
  const parts = keyPath.split('.');
  let current = obj;
  for (const part of parts) {
    if (current === null || current === undefined || typeof current !== 'object') return undefined;
    current = current[part];
  }
  return current;
}

/**
 * Discover all key paths in an object (for autocomplete).
 * @param {any} obj
 * @param {string} prefix
 * @param {number} maxDepth
 * @returns {string[]}
 */
export function discoverKeys(obj, prefix = '', maxDepth = 4) {
  if (!obj || typeof obj !== 'object' || maxDepth <= 0) return [];
  const keys = [];
  for (const [key, val] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    keys.push(path);
    if (val && typeof val === 'object' && !Array.isArray(val)) {
      keys.push(...discoverKeys(val, path, maxDepth - 1));
    }
  }
  return keys;
}

/**
 * Lightweight JSON syntax highlighting for inline display.
 * Returns an HTML string with theme-aware span classes.
 * @param {string} text - raw JSON string
 * @returns {string} HTML
 */
export function highlightJSONSyntax(text) {
  if (!text) return '';
  // Tokenize JSON-like content
  return text.replace(
    /("(?:[^"\\]|\\.)*")\s*:/g,
    '<span class="json-key">$1</span>:'
  ).replace(
    /:\s*("(?:[^"\\]|\\.)*")/g,
    (match, val) => ': <span class="json-string">' + val + '</span>'
  ).replace(
    /:\s*(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g,
    ': <span class="json-number">$1</span>'
  ).replace(
    /:\s*(true|false)/g,
    ': <span class="json-bool">$1</span>'
  ).replace(
    /:\s*(null)/g,
    ': <span class="json-null">$1</span>'
  ).replace(
    /([{}[\]])/g,
    '<span class="json-bracket">$1</span>'
  );
}
