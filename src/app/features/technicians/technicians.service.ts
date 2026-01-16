import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Technician {
  id: number;
  name: string;
  specialty: string;
  phone?: string;
  email?: string;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
}

@Injectable({ providedIn: 'root' })
export class TechniciansService {
  private readonly baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  list(params: { page?: number; pageSize?: number; search?: string } = {}): Observable<PagedResult<Technician> | Technician[]> {
    let hp = new HttpParams();
    if (params.page != null) hp = hp.set('page', params.page);
    if (params.pageSize != null) hp = hp.set('pageSize', params.pageSize);
    if (params.search) hp = hp.set('search', params.search);

    return this.http.get<PagedResult<Technician> | Technician[]>(`${this.baseUrl}/technicians`, { params: hp });
  }

  getById(id: number): Observable<Technician> {
    return this.http.get<Technician>(`${this.baseUrl}/technicians/${id}`);
  }

  create(payload: Omit<Technician, 'id'>): Observable<Technician> {
    return this.http.post<Technician>(`${this.baseUrl}/technicians`, payload);
  }

  update(id: number, payload: Omit<Technician, 'id'>): Observable<Technician> {
    return this.http.put<Technician>(`${this.baseUrl}/technicians/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/technicians/${id}`);
  }
}
