import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthUser, LoginRequest, LoginResponse } from './auth.models';
import { TokenStorageService } from './token-storage.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly baseUrl = environment.apiBaseUrl;
  private readonly _user$ = new BehaviorSubject<AuthUser | null>(null);

  readonly user$ = this._user$.asObservable();

  constructor(private http: HttpClient, private tokens: TokenStorageService) {}

  get token(): string | null {
    return this.tokens.getToken();
  }

  isAuthenticated(): boolean {
    return !!this.token;
  }

  login(payload: LoginRequest): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${this.baseUrl}/auth/login`, payload)
      .pipe(
        tap(res => {
          this.tokens.setToken(res.token);
        })
      );
  }

  loadMe(): Observable<AuthUser> {
    return this.http.get<AuthUser>(`${this.baseUrl}/auth/me`).pipe(tap(u => this._user$.next(u)));
  }

  logout(): void {
    this.tokens.clear();
    this._user$.next(null);
  }
}
