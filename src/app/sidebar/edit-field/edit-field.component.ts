import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FileUploadService, SheetPreview } from '../file-upload/file-upload.service';

@Component({
  selector: 'app-edit-field',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './edit-field.component.html',
  styleUrls: ['./edit-field.component.css'],
})
export class EditFieldComponent {
  sheets: SheetPreview[] = [];
  selectedSheet: SheetPreview | null = null;

  newColumnName: Record<string, string> = {};
  newColumnType: Record<string, string> = {};
  newColumnFormat: Record<string, string> = {};

  dataTypes = ['string', 'number', 'boolean', 'date', 'currency', 'text', 'json', 'array', 'email', 'url'];

  typeFormats: Record<string, string[]> = {
    date: ['yyyy-MM-dd', 'MM/dd/yyyy', 'dd/MM/yyyy', 'MMM dd, yyyy', 'EEEE, MMM d, yyyy'],
    number: ['integer', 'float', 'scientific', 'percentage'],
    currency: ['USD', 'EUR', 'INR', 'JPY'],
    boolean: ['true/false', 'yes/no', '0/1'],
    string: ['default', 'uppercase', 'lowercase', 'capitalize'],
    text: ['plain', 'markdown', 'html'],
    json: ['compact', 'pretty'],
    array: ['comma-separated', 'newline-separated'],
    email: ['default'],
    url: ['default']
  };

  constructor(private fileService: FileUploadService) {}

  ngOnInit() {
    this.sheets = this.fileService.getSheets();
  }

  selectSheet(sheet: SheetPreview) {
    this.selectedSheet = sheet;
    if (sheet) {
      if (!sheet.columnFormats) sheet.columnFormats = {};
      sheet.columns.forEach(col => {
        this.newColumnName[col] = col;
        this.newColumnType[col] = sheet.columnTypes[col] || 'string';
        sheet.columnFormats![col] = sheet.columnFormats![col] || '';
        this.newColumnFormat[col] = sheet.columnFormats![col];
      });
    }
  }

  onSheetSelect(event: Event) {
    const value = (event.target as HTMLSelectElement).value;
    const sheet = this.sheets.find(s => s.name === value);
    if (sheet) this.selectSheet(sheet);
  }

  saveAllChanges() {
    if (!this.selectedSheet) return;

    const sheet = this.selectedSheet;

    // Update columns
    const updatedColumns = sheet.columns.map(col => this.newColumnName[col].trim() || col);
    this.fileService.updateSheetColumns(sheet.name, updatedColumns);
    sheet.columns = [...updatedColumns];

    // Update column types
    updatedColumns.forEach(col => {
      const type = this.newColumnType[col];
      if (type) {
        this.fileService.updateSheetColumnType(sheet.name, col, type);
        sheet.columnTypes[col] = type;
      }
    });

    // Update formats
    updatedColumns.forEach(col => {
      const format = this.newColumnFormat[col];
      if (format !== undefined) {
        sheet.columnFormats![col] = format;
      }
    });

    alert('✅ All changes saved successfully!');
  }

  getFormatsForType(type: string) {
    return this.typeFormats[type] || ['default'];
  }
}
