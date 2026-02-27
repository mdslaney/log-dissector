import { EventBus } from './event-bus.js';
import { StateManager } from './state-manager.js';
import { extractAllJSON, extractKey, discoverKeys } from '../utils/json-utils.js';

/**
 * Default color palette for watch variables.
 */
const WATCH_COLORS = [
  '#00bcd4', // cyan
  '#ff9800', // orange
  '#9c27b0', // purple
  '#4caf50', // green
  '#e91e63', // pink
  '#3f51b5', // indigo
  '#ff5722', // deep orange
  '#009688', // teal
  '#673ab7', // deep purple
  '#2196f3', // blue
];

/** Return next auto-assigned color based on how many watches exist. */
export function nextWatchColor() {
  const used = StateManager.watchConfigs.length;
  return WATCH_COLORS[used % WATCH_COLORS.length];
}

/**
 * Watch engine — per-column JSON key tracking.
 * Scans specified columns for JSON objects containing a given key path,
 * and builds a timeline of value changes.
 */

/** Cache of parsed JSON per cell: Map<"rowIndex:columnName", Array<object>> */
const _jsonCache = new Map();

export const WatchEngine = {
  /** @type {Map<string, {keyPath:string, column:string, entries: Array<{rowIndex:number, value:any, changed:boolean}>}>} */
  timelines: new Map(),

  /**
   * Rebuild all watch timelines from scratch.
   */
  rebuild() {
    this.timelines.clear();
    const configs = StateManager.watchConfigs;
    const rows = StateManager.rows;
    const indices = StateManager.filteredRowIndices;

    for (const config of configs) {
      const timeline = { keyPath: config.keyPath, column: config.column, entries: [] };
      let prevValue = undefined;

      for (const rowIdx of indices) {
        const row = rows[rowIdx];
        if (!row) continue;
        const cellValue = row[config.column];
        if (!cellValue) continue;

        const jsonObjects = this._getJsonObjects(rowIdx, config.column, cellValue);
        let foundValue = undefined;

        for (const obj of jsonObjects) {
          const val = extractKey(obj, config.keyPath);
          if (val !== undefined) {
            foundValue = val;
            break; // Take first match
          }
        }

        if (foundValue !== undefined) {
          const changed = prevValue === undefined || String(foundValue) !== String(prevValue);
          timeline.entries.push({ rowIndex: rowIdx, value: foundValue, changed });
          prevValue = foundValue;
        }
      }

      this.timelines.set(config.id, timeline);
    }

    EventBus.emit('watch-timelines-updated', this.timelines);
  },

  /**
   * Get parsed JSON objects from a cell (cached).
   */
  _getJsonObjects(rowIdx, column, cellValue) {
    const cacheKey = `${rowIdx}:${column}`;
    if (_jsonCache.has(cacheKey)) return _jsonCache.get(cacheKey);

    const segments = extractAllJSON(String(cellValue));
    const objects = segments.filter(s => (s.type === 'json' || s.type === 'map') && s.parsed && typeof s.parsed === 'object')
      .map(s => s.parsed);

    _jsonCache.set(cacheKey, objects);
    return objects;
  },

  /**
   * Discover all available key paths in a given column by sampling rows.
   * @param {string} column
   * @param {number} sampleSize
   * @returns {string[]}
   */
  discoverKeysForColumn(column, sampleSize = 100) {
    const rows = StateManager.rows;
    const keySet = new Set();
    const step = Math.max(1, Math.floor(rows.length / sampleSize));

    for (let i = 0; i < rows.length && keySet.size < 500; i += step) {
      const val = rows[i][column];
      if (!val) continue;
      const segments = extractAllJSON(String(val));
      for (const seg of segments) {
        if ((seg.type === 'json' || seg.type === 'map') && seg.parsed && typeof seg.parsed === 'object') {
          for (const k of discoverKeys(seg.parsed)) {
            keySet.add(k);
          }
        }
      }
    }

    return [...keySet].sort();
  },

  /**
   * Clear the JSON cache (call when loading a new file).
   */
  clearCache() {
    _jsonCache.clear();
    this.timelines.clear();
  },

  /**
   * Get rows where any watch has a change.
   * @returns {Map<number, string[]>} rowIndex -> array of watch colors
   */
  getChangeRows() {
    const changes = new Map();
    const configs = StateManager.watchConfigs;
    for (const config of configs) {
      const timeline = this.timelines.get(config.id);
      if (!timeline) continue;
      const color = config.color || '#00bcd4';
      for (const entry of timeline.entries) {
        if (entry.changed) {
          if (!changes.has(entry.rowIndex)) {
            changes.set(entry.rowIndex, []);
          }
          changes.get(entry.rowIndex).push(color);
        }
      }
    }
    return changes;
  },

  /**
   * Get watch change info for a specific row and column.
   * Returns array of { color, keyPath } for watches that changed on this row in this column.
   */
  getChangesForCell(rowIdx, column) {
    const result = [];
    const configs = StateManager.watchConfigs;
    for (const config of configs) {
      if (config.column !== column) continue;
      const timeline = this.timelines.get(config.id);
      if (!timeline) continue;
      const color = config.color || '#00bcd4';
      for (const entry of timeline.entries) {
        if (entry.rowIndex === rowIdx && entry.changed) {
          result.push({ color, keyPath: config.keyPath });
          break;
        }
      }
    }
    return result;
  }
};

// Rebuild when data changes
EventBus.on('file-loaded', () => {
  WatchEngine.clearCache();
  WatchEngine.rebuild();
});
EventBus.on('search-changed', () => WatchEngine.rebuild());
EventBus.on('watches-changed', () => WatchEngine.rebuild());
