import { EventBus } from './event-bus.js';
import { FilterEngine } from './filter-engine.js';

/**
 * Central application state store.
 */
class StateManagerClass {
  constructor() {
    /** @type {Object[]} */ this.rows = [];
    /** @type {string[]} */ this.headers = [];
    /** @type {string[]} */ this.visibleColumns = [];
    /** @type {number[]} */ this.filteredRowIndices = [];
    /** @type {{id:string, pattern:string, type:string, color:string}[]} */
    this.highlightRules = [];
    /** @type {{id:string, column:string, keyPath:string, label:string}[]} */
    this.watchConfigs = [];
    /** @type {Object.<string, number>} */ this.columnWidths = {};
    /** @type {string} */ this.fileName = '';
    /** @type {string} */ this.searchQuery = '';
    /** @type {boolean} */ this.highlightOnlyMode = false;
    /** @type {'asc'|'desc'|null} */ this.sortOrder = null;
    /** @type {Object} */ this.filterTree = FilterEngine.createRootGroup();
    /** @type {Set<number>} */ this.bookmarks = new Set();
  }

  setFileData(headers, rows, fileName) {
    this.headers = headers;
    this.rows = rows;
    this.fileName = fileName;
    this.filteredRowIndices = rows.map((_, i) => i);
    // Set default visible columns if none persisted
    if (this.visibleColumns.length === 0) {
      this.visibleColumns = headers.includes('_time') && headers.includes('_raw')
        ? ['_time', '_raw']
        : headers.slice(0, 2);
    } else {
      // Keep only columns that exist in new file
      const headerSet = new Set(headers);
      this.visibleColumns = this.visibleColumns.filter(c => headerSet.has(c));
      if (this.visibleColumns.length === 0) {
        this.visibleColumns = headers.includes('_time') && headers.includes('_raw')
          ? ['_time', '_raw']
          : headers.slice(0, 2);
      }
    }
    EventBus.emit('file-loaded', { headers, rows, fileName });
  }

  setVisibleColumns(columns) {
    this.visibleColumns = [...columns];
    EventBus.emit('columns-changed', this.visibleColumns);
  }

  setFilteredRows(indices) {
    this.filteredRowIndices = indices;
    EventBus.emit('search-changed', indices);
  }

  setHighlightRules(rules) {
    this.highlightRules = [...rules];
    EventBus.emit('highlights-changed', this.highlightRules);
    if (this.highlightOnlyMode) EventBus.emit('filter-mode-changed');
  }

  addHighlightRule(rule) {
    this.highlightRules.push(rule);
    EventBus.emit('highlights-changed', this.highlightRules);
    if (this.highlightOnlyMode) EventBus.emit('filter-mode-changed');
  }

  removeHighlightRule(id) {
    this.highlightRules = this.highlightRules.filter(r => r.id !== id);
    EventBus.emit('highlights-changed', this.highlightRules);
    if (this.highlightOnlyMode) EventBus.emit('filter-mode-changed');
  }

  setHighlightOnlyMode(enabled) {
    this.highlightOnlyMode = enabled;
    EventBus.emit('filter-mode-changed');
  }

  setWatchConfigs(configs) {
    this.watchConfigs = [...configs];
    EventBus.emit('watches-changed', this.watchConfigs);
  }

  addWatchConfig(config) {
    this.watchConfigs.push(config);
    EventBus.emit('watches-changed', this.watchConfigs);
  }

  removeWatchConfig(id) {
    this.watchConfigs = this.watchConfigs.filter(w => w.id !== id);
    EventBus.emit('watches-changed', this.watchConfigs);
  }

  updateWatchConfig(id, updates) {
    this.watchConfigs = this.watchConfigs.map(w => w.id === id ? { ...w, ...updates } : w);
    EventBus.emit('watches-changed', this.watchConfigs);
  }

  setColumnWidths(widths) {
    this.columnWidths = { ...widths };
  }

  setColumnWidth(col, width) {
    this.columnWidths[col] = width;
  }

  setSearchQuery(query) {
    this.searchQuery = query;
  }

  setSortOrder(order) {
    this.sortOrder = order;
    EventBus.emit('sort-changed');
  }

  /** Replace the entire filter tree. */
  setFilterTree(tree) {
    this.filterTree = tree || FilterEngine.createRootGroup();
    EventBus.emit('filters-changed', this.filterTree);
  }

  /** Add a node (rule or group) to a parent group (default: root). */
  addFilterNode(node, parentGroupId = 'root') {
    FilterEngine.addChild(this.filterTree, parentGroupId, node);
    EventBus.emit('filters-changed', this.filterTree);
  }

  /** Remove a node by id from the filter tree. */
  removeFilterNode(id) {
    FilterEngine.removeNode(this.filterTree, id);
    EventBus.emit('filters-changed', this.filterTree);
  }

  /** Update properties of a filter node by id. */
  updateFilterNode(id, updates) {
    FilterEngine.updateNode(this.filterTree, id, updates);
    EventBus.emit('filters-changed', this.filterTree);
  }

  toggleBookmark(rowIdx) {
    if (this.bookmarks.has(rowIdx)) {
      this.bookmarks.delete(rowIdx);
    } else {
      this.bookmarks.add(rowIdx);
    }
    EventBus.emit('bookmarks-changed', this.bookmarks);
  }

  removeBookmark(rowIdx) {
    this.bookmarks.delete(rowIdx);
    EventBus.emit('bookmarks-changed', this.bookmarks);
  }

  setBookmarks(indices) {
    this.bookmarks = new Set(indices);
    EventBus.emit('bookmarks-changed', this.bookmarks);
  }

  clearBookmarks() {
    this.bookmarks.clear();
    EventBus.emit('bookmarks-changed', this.bookmarks);
  }

  isBookmarked(rowIdx) {
    return this.bookmarks.has(rowIdx);
  }

  reset() {
    this.rows = [];
    this.headers = [];
    this.visibleColumns = [];
    this.filteredRowIndices = [];
    this.highlightRules = [];
    this.watchConfigs = [];
    this.columnWidths = {};
    this.fileName = '';
    this.searchQuery = '';
    this.highlightOnlyMode = false;
    this.sortOrder = null;
    this.filterTree = FilterEngine.createRootGroup();
    this.bookmarks = new Set();
    EventBus.emit('state-cleared');
  }
}

export const StateManager = new StateManagerClass();
