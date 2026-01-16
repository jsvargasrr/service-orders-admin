import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export type OrderStatus = 'Pending' | 'InProgress' | 'Done' | string;

export interface Order {
  id: number;
  title: string;
  description: string;
  status: OrderStatus;
  clientId: number;
  technicianId: number;
  createdAt?: string;
  scheduledDate?: string;
  // Optional display fields (if backend expands relations)
  clientName?: string;
  clientDocument?: string;
  technicianName?: string;
  technicianSpecialty?: string;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
}

export interface OrdersQuery {
  page?: number;
  pageSize?: number;
  sortField?: string;
  sortOrder?: 1 | -1;
  status?: string;
  technician?: string;
  specialty?: string;
  client?: string;
  document?: string;
  dateFrom?: string;
  dateTo?: string;
}

@Injectable({ providedIn: 'root' })
export class OrdersService {
  private readonly baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  list(q: OrdersQuery = {}): Observable<PagedResult<Order> | Order[]> {
    let hp = new HttpParams();
    Object.entries(q).forEach(([k, v]) => {
      if (v === undefined || v === null || v === '') return;
      hp = hp.set(k, String(v));
    });

    return this.http.get<PagedResult<Order> | Order[]>(`${this.baseUrl}/orders`, { params: hp });
  }

  getById(id: number): Observable<Order> {
    return this.http.get<Order>(`${this.baseUrl}/orders/${id}`);
  }

  create(payload: Omit<Order, 'id'>): Observable<Order> {
    return this.http.post<Order>(`${this.baseUrl}/orders`, payload);
  }

  update(id: number, payload: Omit<Order, 'id'>): Observable<Order> {
    return this.http.put<Order>(`${this.baseUrl}/orders/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/orders/${id}`);
  }

  changeStatus(id: number, status: OrderStatus): Observable<void> {
    return this.http.patch<void>(`${this.baseUrl}/orders/${id}/status`, { status });
  }
}
