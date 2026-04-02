import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FileUploadService, SheetPreview } from '../file-upload/file-upload.service';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

interface SheetSaveResult {
  sheetName: string;
  inserted: number;
  failed: number;
  mappingCreated: boolean;
  success: boolean;
  message: string;
  failedRows?: any[]; // <-- added
}

@Component({
  selector: 'app-save-destination',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './save-destination.component.html',
  styleUrls: ['./save-destination.component.css'],
})
export class SaveDestinationComponent implements OnInit {
  sheets: SheetPreview[] = [];
  selectedSheet: SheetPreview | null = null;

  mongoUrl: string = '';
  inventoryCollection: string = '';
  mappingCollection: string = '';

  saving: boolean = false;
  progress: number = 0;

  batchResults: string[] = [];
  finalSummary: string = '';
  failedRows: any[] = []; // <-- failed rows

  apiUrl = 'http://localhost:3000/api/v1/inventory-destination/save';

  constructor(private fileService: FileUploadService, private http: HttpClient) {}

  ngOnInit() {
    this.sheets = this.fileService.getSheets();
  }

  selectSheet(sheet: SheetPreview) {
    if (this.selectedSheet === sheet) {
      this.selectedSheet = null;
      sheet.selected = false;
    } else {
      if (this.selectedSheet) this.selectedSheet.selected = false;
      sheet.selected = true;
      this.selectedSheet = sheet;
    }
  }

  // ---------------- SAVE SHEET DATA ----------------
  async saveData(rowsToSave?: any[]) {
    if (!this.selectedSheet) {
      alert('Please select one sheet');
      return;
    }
    if (!this.mongoUrl || !this.inventoryCollection || !this.mappingCollection) {
      alert('Please provide MongoDB URL and collection names');
      return;
    }

    this.saving = true;
    this.progress = 0;
    this.batchResults = [];
    this.finalSummary = '';
    this.failedRows = [];

    const sheet = this.selectedSheet;
    const batchSize = 500;
    const totalRows = (rowsToSave || sheet.rows).length;
    let totalInserted = 0;
    let totalFailed = 0;
    let mappingCreated = false;

    const dataToSave = rowsToSave || sheet.rows;

    for (let i = 0; i < totalRows; i += batchSize) {
      const batchData = dataToSave.slice(i, i + batchSize);

      const payload = {
        url: this.mongoUrl,
        inventoryCollection: this.inventoryCollection,
        mappingCollection: this.mappingCollection,
        data: batchData,
        mapping: {
          sheetName: sheet.name,
          columns: sheet.columns,
          columnTypes: sheet.columnTypes
        }
      };

      try {
        const res: any = await firstValueFrom(this.http.post(this.apiUrl, payload));

        const inserted = res.insertedCount || 0;
        const failed = res.failedCount || 0;

        totalInserted += inserted;
        totalFailed += failed;

        mappingCreated = mappingCreated || !res.mappingExists;

        this.batchResults.push(
          `Batch ${Math.floor(i / batchSize) + 1}: ✅ Inserted ${inserted}, ❌ Failed ${failed}`
        );

        // store failed rows
        if (res.failedRows?.length) this.failedRows.push(...res.failedRows);

      } catch (err: any) {
        totalFailed += batchData.length;
        this.batchResults.push(
          `Batch ${Math.floor(i / batchSize) + 1}: ❌ Failed all ${batchData.length} rows - ${err?.error?.message || err.message}`
        );
        this.failedRows.push(...batchData);
      }

      this.progress = Math.min(Math.round(((i + batchSize) / totalRows) * 100), 100);
    }

    this.finalSummary = `Total: ✅ Inserted ${totalInserted}, ❌ Failed ${totalFailed}, Mapping ${mappingCreated ? 'Created' : 'Exists'}`;
    this.saving = false;
    this.progress = 100;
  }

  // ---------------- RETRY FAILED ROWS ----------------
  retryFailedRows() {
    if (!this.failedRows.length) return;
    this.saveData(this.failedRows); // call saveData with failed rows
    this.failedRows = []; // reset after retry
  }
}
