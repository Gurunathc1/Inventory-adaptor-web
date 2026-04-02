import { Component, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InventoryService } from './inventory.service';
import {
  Chart,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  PieController,
  ArcElement,
  Tooltip as ChartTooltip,
  Legend
} from 'chart.js';
import { Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

Chart.register(BarController, BarElement, CategoryScale, LinearScale, PieController, ArcElement, ChartTooltip, Legend);

@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './inventory.component.html',
  styleUrls: ['./inventory.component.css']
})
export class InventoryComponent implements AfterViewInit {
  @ViewChild('barCanvas', { static: false }) barCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('pieCanvas', { static: false }) pieCanvas!: ElementRef<HTMLCanvasElement>;

  selectedFile: File | null = null;
  message = '';
  loading = false;
  uploadedData: any[] = [];
  showChart = false;

  sheetNames: string[] = [];
  selectedSheet: string = '';
  sheetHeaders: Record<string, string[]> = {};

  editingHeader: Record<string, Record<string, boolean>> = {};
  editedHeaderValues: Record<string, Record<string, string>> = {};

  filters: Record<string, any> = {
    quantity: '',
    price: ''
  };

  latestUpload: any = null;
  uploadHistory: any[] = [];
  showHistory = false;

  barChart: any;
  pieChart: any;

  constructor(private inventoryService: InventoryService,private router: Router, private authService:AuthService) {}

  ngAfterViewInit() {}

  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
    this.sheetNames = [];
    this.selectedSheet = '';
    this.uploadedData = [];
    this.showChart = false;
    this.latestUpload = null;
    this.uploadHistory = [];
    this.sheetHeaders = {};
  }

  onReadSheets() {
    if (!this.selectedFile) {
      this.message = 'Please select a file first';
      return;
    }

    this.inventoryService.readSheetNames(this.selectedFile).subscribe({
      next: (res: any) => {
        this.sheetNames = res.sheetNames || [];
        this.message = this.sheetNames.length ? 'Sheets loaded successfully' : 'No sheets found';
      },
      error: (err) => {
        this.message = err.error?.message || 'Failed to read sheets';
      }
    });
  }

  onUpload() {
    if (!this.selectedFile) {
      this.message = 'Please select a file!';
      return;
    }

    this.loading = true;
    this.message = '';

    const activeFilters: Record<string, any> = {};
    Object.keys(this.filters).forEach(key => {
      const value = this.filters[key];
      if (value !== '' && value !== null && value !== undefined) {
        activeFilters[key] = Number(value);
      }
    });

    this.inventoryService.uploadFile(this.selectedFile, activeFilters, this.selectedSheet || undefined)
      .subscribe({
        next: (res: any) => {
          this.loading = false;
          this.message = res.message || 'File uploaded successfully';
          this.uploadedData = res.data || [];
          this.showChart = false;

          if (this.uploadedData.length === 0) {
            this.message = 'No data matches the applied filters.';
          }

          // ✅ Collect headers per sheet
          this.sheetHeaders = {};
          if (this.selectedSheet) {
            const keys = new Set<string>();
            this.uploadedData.forEach((item: any) => {
              Object.keys(item).forEach(k => { if (k !== 'extraFields') keys.add(k); });
              if (item.extraFields) Object.keys(item.extraFields).forEach(k => keys.add(k));
            });
            this.sheetHeaders[this.selectedSheet] = Array.from(keys);
          } else {
            const sheetMap: Record<string, any[]> = {};
            res.data.forEach((item: any) => {
              const sheet = item.sheetName || 'Sheet1';
              if (!sheetMap[sheet]) sheetMap[sheet] = [];
              sheetMap[sheet].push(item);
            });

            Object.keys(sheetMap).forEach(sheet => {
              const keys = new Set<string>();
              sheetMap[sheet].forEach((item: any) => {
                Object.keys(item).forEach(k => { if (k !== 'extraFields') keys.add(k); });
                if (item.extraFields) Object.keys(item.extraFields).forEach(k => keys.add(k));
              });
              this.sheetHeaders[sheet] = Array.from(keys);
            });
          }

          // Initialize edit tracking
          Object.keys(this.sheetHeaders).forEach(sheet => {
            this.editingHeader[sheet] = {};
            this.editedHeaderValues[sheet] = {};
            this.sheetHeaders[sheet].forEach(header => {
              this.editingHeader[sheet][header] = false;
              this.editedHeaderValues[sheet][header] = header;
            });
          });

          this.loadUploadHistory();
        },
        error: (err) => {
          this.loading = false;
          this.message = err.error?.message || 'Upload failed';
        }
      });
  }

  startEditing(sheet: string, header: string) {
    this.editingHeader[sheet][header] = true;
  }

  saveHeader(sheet: string, header: string) {
    this.sheetHeaders[sheet] = this.sheetHeaders[sheet].map(h => h === header ? this.editedHeaderValues[sheet][header] : h);
    this.editingHeader[sheet][header] = false;
  }

  getObjectKeys(obj: Record<string, any>) {
    return Object.keys(obj);
  }

  showCharts() {
    if (!this.uploadedData.length) {
      this.message = 'No uploaded data to display!';
      return;
    }

    this.showChart = true;

    setTimeout(() => {
      if (!this.barCanvas || !this.pieCanvas) return;

      const labels = this.uploadedData.map(item => item.name || 'Unknown');
      const quantities = this.uploadedData.map(item => item.quantity);
      const categories = this.uploadedData.map(item => item.category || 'Other');

      if (this.barChart) this.barChart.destroy();
      if (this.pieChart) this.pieChart.destroy();

      this.barChart = new Chart(this.barCanvas.nativeElement, {
        type: 'bar',
        data: {
          labels,
          datasets: [{ label: 'Quantity per Item', data: quantities, backgroundColor: '#4a90e2' }]
        },
        options: { responsive: true, plugins: { legend: { display: false } } }
      });

      const categoryMap: any = {};
      categories.forEach((cat: string, i: number) => {
        categoryMap[cat] = (categoryMap[cat] || 0) + quantities[i];
      });

      this.pieChart = new Chart(this.pieCanvas.nativeElement, {
        type: 'pie',
        data: {
          labels: Object.keys(categoryMap),
          datasets: [{
            label: 'Category Distribution',
            data: Object.values(categoryMap),
            backgroundColor: ['#4a90e2','#357ab8','#2c5c95','#f39c12','#e74c3c']
          }]
        },
        options: { responsive: true, plugins: { legend: { position: 'bottom' } } }
      });
    }, 50);
  }

  loadUploadHistory() {
    this.inventoryService.getUploadHistory().subscribe({
      next: (res: any) => {
        const sorted = res?.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        this.uploadHistory = sorted.slice(0, 5);
        this.latestUpload = sorted.length ? sorted[0] : null;
      },
      error: (err) => {
        console.error(err);
      }
    });
  }

  toggleHistory() {
    this.showHistory = !this.showHistory;
  }

  getTooltip(upload: any): string {
    const filters = upload.filters ? JSON.stringify(upload.filters) : 'None';
    const endpoint = upload.restApiEndpoint || 'None';
    return `Filters: ${filters}\nREST API: ${endpoint}`;
  }

}
