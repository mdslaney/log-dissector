import { EventBus } from './event-bus.js';
import { FilterEngine } from './filter-engine.js';

const KEY_PREFIX = 'logview:';
const KEYS = {
  highlights: KEY_PREFIX + 'highlights',
  columns: KEY_PREFIX + 'columns',
  notes: KEY_PREFIX + 'notes',
  fileName: KEY_PREFIX + 'fileName',
  watches: KEY_PREFIX + 'watches',
  columnWidths: KEY_PREFIX + 'columnWidths',
  filters: KEY_PREFIX + 'filters',
  bookmarks: KEY_PREFIX + 'bookmarks',
};

function safeParse(json, fallback) {
  try { return json ? JSON.parse(json) : fallback; }
  catch { return fallback; }
}

export const Persistence = {
  saveHighlights(rules) {
    localStorage.setItem(KEYS.highlights, JSON.stringify(rules));
  },

  loadHighlights() {
    return safeParse(localStorage.getItem(KEYS.highlights), []);
  },

  saveColumns(columns) {
    localStorage.setItem(KEYS.columns, JSON.stringify(columns));
  },

  loadColumns() {
    return safeParse(localStorage.getItem(KEYS.columns), []);
  },

  saveNotes(notes) {
    localStorage.setItem(KEYS.notes, JSON.stringify(notes));
  },

  loadNotes() {
    return safeParse(localStorage.getItem(KEYS.notes), {});
  },

  saveFileName(name) {
    localStorage.setItem(KEYS.fileName, name);
  },

  loadFileName() {
    return localStorage.getItem(KEYS.fileName) || '';
  },

  saveWatches(watches) {
    localStorage.setItem(KEYS.watches, JSON.stringify(watches));
  },

  loadWatches() {
    return safeParse(localStorage.getItem(KEYS.watches), []);
  },

  saveColumnWidths(widths) {
    localStorage.setItem(KEYS.columnWidths, JSON.stringify(widths));
  },

  loadColumnWidths() {
    return safeParse(localStorage.getItem(KEYS.columnWidths), {});
  },

  saveFilters(tree) {
    localStorage.setItem(KEYS.filters, JSON.stringify(tree));
  },

  loadFilters() {
    const raw = safeParse(localStorage.getItem(KEYS.filters), null);
    // Migration: old format was a flat array of rules
    if (Array.isArray(raw)) {
      const tree = FilterEngine.migrateFromFlatRules(raw);
      // Persist the migrated tree so migration only happens once
      this.saveFilters(tree);
      return tree;
    }
    // Valid tree
    if (raw && raw.type === 'group') return raw;
    // Default empty
    return FilterEngine.createRootGroup();
  },

  saveBookmarks(bookmarks) {
    localStorage.setItem(KEYS.bookmarks, JSON.stringify([...bookmarks]));
  },

  loadBookmarks() {
    return safeParse(localStorage.getItem(KEYS.bookmarks), []);
  },

  /**
   * Export current config as a downloadable .logview.json file.
   */
  exportConfig(stateManager, noteStore) {
    const data = {
      version: 1,
      fileName: stateManager.fileName,
      exportDate: new Date().toISOString(),
      highlights: stateManager.highlightRules,
      visibleColumns: stateManager.visibleColumns,
      columnWidths: stateManager.columnWidths,
      notes: noteStore.getAllNotes(),
      watches: stateManager.watchConfigs.map(w => ({
        column: w.column,
        keyPath: w.keyPath,
        label: w.label,
        color: w.color
      })),
      filters: stateManager.filterTree,
      bookmarks: [...stateManager.bookmarks]
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = (stateManager.fileName || 'logview') + '.logview.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

  /**
   * Import a .logview.json config file.
   * @param {Object} config - parsed JSON object
   * @param {Object} stateManager
   * @param {Object} noteStore
   */
  importConfig(config, stateManager, noteStore) {
    if (config.highlights) {
      stateManager.setHighlightRules(config.highlights);
      this.saveHighlights(config.highlights);
    }
    if (config.visibleColumns) {
      stateManager.visibleColumns = config.visibleColumns;
      this.saveColumns(config.visibleColumns);
    }
    if (config.columnWidths) {
      stateManager.setColumnWidths(config.columnWidths);
      this.saveColumnWidths(config.columnWidths);
    }
    if (config.notes) {
      noteStore.loadFromObject(config.notes);
      this.saveNotes(config.notes);
    }
    if (config.watches) {
      const watches = config.watches.map(w => ({
        id: crypto.randomUUID(),
        column: w.column,
        keyPath: w.keyPath,
        label: w.label || `${w.column}.${w.keyPath}`,
        color: w.color || '#00bcd4'
      }));
      stateManager.setWatchConfigs(watches);
      this.saveWatches(watches);
    }
    if (config.filters) {
      // Handle both old flat-array and new tree formats
      const tree = Array.isArray(config.filters)
        ? FilterEngine.migrateFromFlatRules(config.filters)
        : (config.filters.type === 'group' ? config.filters : FilterEngine.createRootGroup());
      stateManager.setFilterTree(tree);
      this.saveFilters(tree);
    }
    if (config.bookmarks) {
      stateManager.setBookmarks(config.bookmarks);
      this.saveBookmarks(config.bookmarks);
    }
    return config.fileName || '';
  },

  clearAll() {
    Object.values(KEYS).forEach(k => localStorage.removeItem(k));
    // Theme is stored separately and not cleared
  }
};
