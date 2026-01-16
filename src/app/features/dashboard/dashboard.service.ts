import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

export interface OrdersSummaryItem {
  status: string;
  count: number;
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  getOrdersSummary(): Observable<OrdersSummaryItem[] | Record<string, number>> {
    return this.http.get<OrdersSummaryItem[] | Record<string, number>>(`${this.baseUrl}/orders/summary`);
  }
}
