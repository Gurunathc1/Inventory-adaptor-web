import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface UploadHistory {
  uploadRunId: string;
  sheetName: string;
  totalRows: number;
  totalInserted: number;
  totalFailed: number;
  mappingStatus: string;
  batchResults: string[];
  createdAt: Date;
}

@Component({
  selector: 'app-summary',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './summary.component.html',
  styleUrls: ['./summary.component.css']
})
export class SummaryComponent implements OnInit {
  apiUrl = 'http://localhost:3000/api/v1/inventory-destination';

  url: string = '';
  inventoryCollection: string = '';
  mappingCollection: string = '';

  histories: UploadHistory[] = [];
  loadingHistory = false;

  // For inline data display
  openDataId: string | null = null;
  openMappingId: string | null = null;
  displayedData: any[] = [];
  displayedMapping: any = null;
  loadingData = false;

  usedUrls: string[] = [];
usedInventoryCollections: string[] = [];
usedMappingCollections: string[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit() {
     this.usedUrls = JSON.parse(localStorage.getItem('usedUrls') || '[]');
  this.usedInventoryCollections = JSON.parse(localStorage.getItem('usedInventory') || '[]');
  this.usedMappingCollections = JSON.parse(localStorage.getItem('usedMapping') || '[]');
  }

  fetchLastUploads() {
    if (!this.url) return alert('Please enter MongoDB URL to fetch history');
    this.loadingHistory = true;

    this.http.get<UploadHistory[]>(`${this.apiUrl}/history`, {
  params: { url: this.url, limit: '10' },
  withCredentials: true
})
.subscribe({
      next: res => {
        this.histories = res.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        this.loadingHistory = false;
      },
      error: err => { console.error('Failed to fetch upload history', err); this.loadingHistory = false; }
    });
  }

  showData(upload: UploadHistory) {
    if (!this.url || !this.inventoryCollection) return alert('Please enter MongoDB URL and inventory collection');

    // Toggle close if clicking the same row
    if (this.openDataId === upload.uploadRunId) {
      this.openDataId = null;
      this.displayedData = [];
      return;
    }

    this.openDataId = upload.uploadRunId;
    this.loadingData = true;
    this.displayedData = [];

    this.http.get<any[]>(`${this.apiUrl}/data/${upload.uploadRunId}`, {
  params: { url: this.url, inventoryCollection: this.inventoryCollection },
  withCredentials: true
}).subscribe({
      next: res => { this.displayedData = res; this.loadingData = false; },
      error: err => { console.error(err); this.loadingData = false; }
    });
  }

  showMapping(upload: UploadHistory) {
    if (!this.url || !this.mappingCollection) return alert('Please enter MongoDB URL and mapping collection');

    if (this.openMappingId === upload.uploadRunId) {
      this.openMappingId = null;
      this.displayedMapping = null;
      return;
    }

    this.openMappingId = upload.uploadRunId;
    this.loadingData = true;
    this.displayedMapping = null;

    this.http.get<any>(`${this.apiUrl}/mapping/${upload.sheetName}`, {
  params: { url: this.url, mappingCollection: this.mappingCollection },
  withCredentials: true
}).subscribe({
      next: res => { this.displayedMapping = res; this.loadingData = false; },
      error: err => { console.error(err); this.loadingData = false; }
    });
  }

  formatDate(date: string | Date) {
    return new Date(date).toLocaleString();
  }

  
}
