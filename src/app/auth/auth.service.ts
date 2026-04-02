import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import * as jwt_decode from 'jwt-decode';

interface User {
  name: string;
  email: string;
  password: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:3000/api/v1/';
  private token: string = '';
  private userRole: string = '';

  constructor(
    private http: HttpClient
  ) {}

  login(email: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}auth/login`, { email, password }, { withCredentials: true })
      .pipe(
        tap(async(res: any) => {
          this.token = res.token;
          if(this.token){
          // const jwt_decode = (await import('jwt-decode')).default;
          // const decoded: any = (jwt_decode as any)(this.token);
          this.userRole = res.user.roles[0]; 
          }
        })
      );
  }

  getToken(): string {
    return this.token;
  }

  getUserRole(): string {
    return this.userRole;
  }

  isLoggedIn(): boolean {
    return !!this.token;
  }

  logout(): void {
    this.token = '';
    this.userRole = '';
  }

  signup(user: User): Observable<any> {
    return this.http.post(`${this.apiUrl}user/signup`, user);
  }
}
