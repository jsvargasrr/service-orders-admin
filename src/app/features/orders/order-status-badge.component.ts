import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { TagModule } from 'primeng/tag';
import { OrderStatus } from './orders.service';

@Component({
  selector: 'app-order-status-badge',
  standalone: true,
  imports: [TagModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './order-status-badge.component.html'
})

export class OrderStatusBadgeComponent {
  @Input({ required: true }) status!: OrderStatus;

  get severity(): 'success' | 'info' | 'warning' | 'danger' | undefined {
    const s = String(this.status);
    if (s === 'Done') return 'success';
    if (s === 'InProgress') return 'info';
    if (s === 'Pending') return 'warning';
    return undefined;
  }

  get label(): string {
    return String(this.status);
  }
}
