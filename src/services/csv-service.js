import Papa from 'papaparse';
import { StateManager } from './state-manager.js';

/**
 * CSV parsing service using Papa Parse.
 */
export const CsvService = {
  /**
   * Parse a CSV File object.
   * @param {File} file
   * @returns {Promise<{headers: string[], rows: Object[]}>}
   */
  parseFile(file) {
    return new Promise((resolve, reject) => {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        dynamicTyping: false,
        complete(results) {
          const headers = results.meta.fields || [];
          const rows = results.data || [];
          StateManager.setFileData(headers, rows, file.name);
          resolve({ headers, rows });
        },
        error(err) {
          reject(err);
        }
      });
    });
  }
};
