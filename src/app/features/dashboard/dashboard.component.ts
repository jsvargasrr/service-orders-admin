import { AsyncPipe, NgFor, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CardModule } from 'primeng/card';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { map, shareReplay } from 'rxjs';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { DashboardService, OrdersSummaryItem } from './dashboard.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [NgIf, NgFor, AsyncPipe, CardModule, ProgressSpinnerModule, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard.component.html'
})

export class DashboardComponent {
  summary$ = this.dashboard.getOrdersSummary().pipe(
    map(res => this.normalize(res)),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  constructor(private dashboard: DashboardService) {}

  trackByStatus(_: number, item: OrdersSummaryItem): string {
    return item.status;
  }

  private normalize(res: OrdersSummaryItem[] | Record<string, number>): OrdersSummaryItem[] {
    if (Array.isArray(res)) return res;
    return Object.entries(res).map(([status, count]) => ({ status, count }));
  }
}
