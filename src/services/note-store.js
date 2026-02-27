import { EventBus } from './event-bus.js';

/**
 * Note storage service. Notes keyed by "rowIndex:columnName".
 */
class NoteStoreClass {
  constructor() {
    /** @type {Map<string, string>} */
    this._notes = new Map();
  }

  _key(row, col) {
    return `${row}:${col}`;
  }

  getNote(row, col) {
    return this._notes.get(this._key(row, col)) || null;
  }

  setNote(row, col, text) {
    if (!text || text.trim() === '') {
      this.deleteNote(row, col);
      return;
    }
    this._notes.set(this._key(row, col), text);
    EventBus.emit('notes-changed');
  }

  deleteNote(row, col) {
    this._notes.delete(this._key(row, col));
    EventBus.emit('notes-changed');
  }

  hasNote(row, col) {
    return this._notes.has(this._key(row, col));
  }

  /**
   * Get all notes as a plain object for serialization.
   * @returns {Object.<string, string>}
   */
  getAllNotes() {
    const obj = {};
    for (const [k, v] of this._notes) {
      obj[k] = v;
    }
    return obj;
  }

  /**
   * Load notes from a plain object (e.g. from persistence).
   * @param {Object.<string, string>} obj
   */
  loadFromObject(obj) {
    this._notes.clear();
    for (const [k, v] of Object.entries(obj)) {
      this._notes.set(k, v);
    }
    EventBus.emit('notes-changed');
  }

  /**
   * Get all row indices that have at least one note.
   * @returns {Set<number>}
   */
  getNotedRows() {
    const rows = new Set();
    for (const key of this._notes.keys()) {
      const rowIdx = parseInt(key.split(':')[0], 10);
      if (!isNaN(rowIdx)) rows.add(rowIdx);
    }
    return rows;
  }

  clear() {
    this._notes.clear();
    EventBus.emit('notes-changed');
  }
}

export const NoteStore = new NoteStoreClass();
