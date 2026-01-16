import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable, shareReplay } from 'rxjs';

export interface CatalogItem {
  value: string;
  label: string;
}

@Injectable({ providedIn: 'root' })
export class CatalogsService {
  private readonly baseUrl = environment.apiBaseUrl;
  private orderStatus$?: Observable<CatalogItem[] | string[]>;

  constructor(private http: HttpClient) {}

  getOrderStatuses(): Observable<CatalogItem[] | string[]> {
    if (!this.orderStatus$) {
      this.orderStatus$ = this.http
        .get<CatalogItem[] | string[]>(`${this.baseUrl}/catalogs/order-statuses`)
        .pipe(shareReplay({ bufferSize: 1, refCount: true }));
    }
    return this.orderStatus$;
  }
}
