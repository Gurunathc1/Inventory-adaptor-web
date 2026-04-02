import { Injectable } from '@angular/core';
import * as XLSX from 'xlsx';
import { BehaviorSubject } from 'rxjs';

export interface SheetPreview {
  name: string;
  columns: string[];
  columnTypes: Record<string, string>;
  rows: any[];
  selected: boolean;
  showFilters: boolean;
  activeFilters: Record<string, boolean>;
  columnFormats?: Record<string, string>
}

@Injectable({
  providedIn: 'root'
})
export class FileUploadService {
  private sheetsSubject = new BehaviorSubject<SheetPreview[]>([]);
  sheets$ = this.sheetsSubject.asObservable();

  get sheets(): SheetPreview[] {
    return this.sheetsSubject.value;
  }

  constructor() {}

  readFile(file: File): Promise<SheetPreview[]> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e: ProgressEvent<FileReader>) => {
        try {
          const workbook = XLSX.read(e.target?.result, { type: 'array' });
          const sheets = workbook.SheetNames.map(name => {
            const ws = workbook.Sheets[name];
            const rows = XLSX.utils.sheet_to_json(ws, { defval: '' }) as Record<string, any>[];
            const columns = rows.length ? Object.keys(rows[0]) : [];

            const columnTypes: Record<string, string> = {};
            columns.forEach(col => (columnTypes[col] = 'string'));

            const activeFilters: Record<string, boolean> = {};
            columns.forEach(col => (activeFilters[col] = true));

            return {
              name,
              columns,
              columnTypes,
              rows,
              selected: false,
              showFilters: false,
              activeFilters
            };
          });

          this.sheetsSubject.next(sheets);
          resolve(sheets);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = reject;
      if (file) reader.readAsArrayBuffer(file);
      else reject(new Error('No file selected'));
    });
  }

  getSheets(): SheetPreview[] {
    return this.sheets;
  }

  updateSheetColumnType(sheetName: string, columnName: string, type: string) {
    const sheets = this.sheets.map(s => {
      if (s.name === sheetName) {
        s.columnTypes[columnName] = type;
      }
      return s;
    });
    this.sheetsSubject.next(sheets);
  }

  updateSheetColumns(sheetName: string, newColumns: string[]) {
    const sheets = this.sheets.map(s => {
      if (s.name === sheetName) {
        const oldColumns = [...s.columns];
        s.columns = newColumns;

        // remap row data
        s.rows = s.rows.map(row => {
          const newRow: Record<string, any> = {};
          newColumns.forEach((col, i) => {
            const oldCol = oldColumns[i];
            newRow[col] = row[oldCol];
          });
          return newRow;
        });

        // preserve or default types
        const newTypes: Record<string, string> = {};
        newColumns.forEach(col => {
          newTypes[col] = s.columnTypes[col] || 'string';
        });
        s.columnTypes = newTypes;
      }
      return s;
    });

    this.sheetsSubject.next(sheets);
  }
}
