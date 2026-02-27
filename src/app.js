/**
 * Log Dissector — Application entry point.
 *
 * Imports all services, utilities, and web components so they self-register,
 * then bootstraps the application by restoring persisted state.
 */

/* ── Services ── */
import { ThemeService } from './services/theme-service.js';
import { StateManager } from './services/state-manager.js';
import { NoteStore } from './services/note-store.js';
import { Persistence } from './services/persistence.js';
import './services/event-bus.js';
import './services/csv-service.js';
import './services/search-engine.js';
import './services/highlight-engine.js';
import './services/watch-engine.js';
import './services/filter-engine.js';

/* ── Utilities (used by components, imported here to ensure bundling) ── */
import './utils/json-utils.js';
import './utils/dom-utils.js';

/* ── Web Components (self-registering) ── */
import './components/app-shell.js';
import './components/file-dropzone.js';
import './components/app-toolbar.js';
import './components/column-selector.js';
import './components/search-bar.js';
import './components/theme-toggle.js';
import './components/log-table.js';
import './components/cell-dialog.js';
import './components/json-viewer.js';
import './components/note-editor.js';
import './components/confirm-dialog.js';
import './components/highlight-manager.js';
import './components/filter-manager.js';
import './components/row-filter-dialog.js';
import './components/mini-map.js';
import './components/watch-panel.js';
import './components/ladder-panel.js';
import './components/bookmark-panel.js';

/* ── Bootstrap ── */
function init() {
  // 1. Theme first (prevents flash of wrong theme)
  ThemeService.init();

  // 2. Restore persisted config into StateManager
  const highlights = Persistence.loadHighlights();
  if (highlights.length) {
    StateManager.highlightRules = highlights;
  }

  const columns = Persistence.loadColumns();
  if (columns.length) {
    StateManager.visibleColumns = columns;
  }

  const columnWidths = Persistence.loadColumnWidths();
  if (Object.keys(columnWidths).length) {
    StateManager.columnWidths = columnWidths;
  }

  const watches = Persistence.loadWatches();
  if (watches.length) {
    StateManager.watchConfigs = watches;
  }

  const filterTree = Persistence.loadFilters();
  if (filterTree && filterTree.children && filterTree.children.length > 0) {
    StateManager.filterTree = filterTree;
  }

  const bookmarks = Persistence.loadBookmarks();
  if (bookmarks.length) {
    StateManager.bookmarks = new Set(bookmarks);
  }

  // 3. Restore notes
  const notes = Persistence.loadNotes();
  if (notes && Object.keys(notes).length) {
    NoteStore.loadFromObject(notes);
  }

  console.log('%c[Log Dissector]%c Initialized', 'color:#2196F3;font-weight:bold', 'color:inherit');
}

// Run when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
