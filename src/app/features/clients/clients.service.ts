import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Client {
  id: number;
  name: string;
  document: string;
  email?: string;
  phone?: string;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
}

@Injectable({ providedIn: 'root' })
export class ClientsService {
  private readonly baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  list(params: { page?: number; pageSize?: number; search?: string } = {}): Observable<PagedResult<Client> | Client[]> {
    let hp = new HttpParams();
    if (params.page != null) hp = hp.set('page', params.page);
    if (params.pageSize != null) hp = hp.set('pageSize', params.pageSize);
    if (params.search) hp = hp.set('search', params.search);

    return this.http.get<PagedResult<Client> | Client[]>(`${this.baseUrl}/clients`, { params: hp });
  }

  getById(id: number): Observable<Client> {
    return this.http.get<Client>(`${this.baseUrl}/clients/${id}`);
  }

  create(payload: Omit<Client, 'id'>): Observable<Client> {
    return this.http.post<Client>(`${this.baseUrl}/clients`, payload);
  }

  update(id: number, payload: Omit<Client, 'id'>): Observable<Client> {
    return this.http.put<Client>(`${this.baseUrl}/clients/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/clients/${id}`);
  }
}
