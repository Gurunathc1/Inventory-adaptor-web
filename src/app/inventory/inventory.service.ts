import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class InventoryService {
  private apiUrl = 'http://localhost:3000/api/v1/inventory-adapter';

  constructor(private http: HttpClient) {}

  uploadFile(file: File, filters?: Record<string, any>, sheetName?: string): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);

    if (filters && Object.keys(filters).length > 0) {
      formData.append('filters', JSON.stringify(filters));
    }

    if (sheetName) {
      formData.append('sheetName', sheetName);
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${localStorage.getItem('token') || ''}`
    });

    return this.http.post(`${this.apiUrl}/upload`, formData, { headers });
  }

  getUploadHistory(): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${localStorage.getItem('token') || ''}`
    });
    return this.http.get(`${this.apiUrl}/history`, { headers });
  }

  readSheetNames(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);

    const headers = new HttpHeaders({
      Authorization: `Bearer ${localStorage.getItem('token') || ''}`
    });

    return this.http.post(`${this.apiUrl}/read-sheets`, formData, { headers });
  }


  
}