import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FileUploadService, SheetPreview } from './file-upload.service';
import { Subscription } from 'rxjs';
import { ScrollingModule } from '@angular/cdk/scrolling';

interface TableFilter {
  column: string;
  value: string;
}

@Component({
  selector: 'app-file-upload',
  standalone: true,
  imports: [CommonModule, FormsModule, ScrollingModule],
  templateUrl: './file-upload.component.html',
  styleUrls: ['./file-upload.component.css']
})
export class FileUploadComponent implements OnInit {
  sheets: SheetPreview[] = [];
  selectedSheets: SheetPreview[] = [];
  fileName = '';
  loading = false;
  filters: Record<string, TableFilter[]> = {};
  showFilterUI: Record<string, boolean> = {};
  newFilterColumn: Record<string, string> = {};
  newFilterValue: Record<string, string> = {};
  private sub!: Subscription;

  constructor(private fileService: FileUploadService) {}

  ngOnInit() {
    this.sub = this.fileService.sheets$.subscribe(sheets => {
      this.sheets = sheets;
    });
  }

  ngOnDestroy() {
    this.sub.unsubscribe();
  }

  get canDisplaySheets(): boolean {
    return this.sheets.some(s => s.selected);
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || !input.files[0]) return; 

    const file = input.files[0];
    this.fileName = file.name;
    this.loading = true;

    this.fileService.readFile(file).then(
      () => (this.loading = false),
      err => {
        console.error(err);
        this.loading = false;
      }
    );
  }

  toggleSheetSelection(sheet: SheetPreview) {
    sheet.selected = !sheet.selected;
  }

  displaySheets() {
    this.selectedSheets = this.sheets.filter(s => s.selected);
    this.selectedSheets.forEach(sheet => {
      if (!this.filters[sheet.name]) this.filters[sheet.name] = [];
      this.showFilterUI[sheet.name] = false;
      this.newFilterColumn[sheet.name] = sheet.columns[0] || '';
      this.newFilterValue[sheet.name] = '';
    });
  }

  toggleFilterUI(sheetName: string) {
    this.showFilterUI[sheetName] = !this.showFilterUI[sheetName];
  }

  addFilter(sheet: SheetPreview) {
    const column = this.newFilterColumn[sheet.name];
    const value = this.newFilterValue[sheet.name];
    if (!column || !value) return;
    if (!this.filters[sheet.name]) this.filters[sheet.name] = [];
    this.filters[sheet.name].push({ column, value });
    this.newFilterValue[sheet.name] = '';
  }

  removeFilter(sheetName: string, index: number) {
    this.filters[sheetName].splice(index, 1);
  }

  applyFilters(sheet: SheetPreview): any[] {
    const sheetFilters = this.filters[sheet.name] || [];
    if (!sheetFilters.length) return sheet.rows;
    return sheet.rows.filter(row =>
      sheetFilters.every(f => {
        const cellValue = (row[f.column] + '').toLowerCase();
        const filterValue = f.value.toLowerCase();
        return cellValue.includes(filterValue);
      })
    );
  }
}
