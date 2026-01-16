import { AsyncPipe, DatePipe, NgFor, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnDestroy } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { Subject, debounceTime, distinctUntilChanged, map, shareReplay, takeUntil } from 'rxjs';
import { NotifyService } from '../../core/api/notify.service';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { CatalogItem, CatalogsService } from './catalogs.service';
import { Order, OrdersService, PagedResult, OrderStatus } from './orders.service';
import { OrderStatusBadgeComponent } from './order-status-badge.component';

@Component({
  selector: 'app-orders-list',
  standalone: true,
  imports: [
    NgIf,
    NgFor,
    AsyncPipe,
    DatePipe,
    ReactiveFormsModule,
    RouterLink,
    ButtonModule,
    InputTextModule,
    DropdownModule,
    CalendarModule,
    TableModule,
    PageHeaderComponent,
    OrderStatusBadgeComponent
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './orders-list.component.html'
})

export class OrdersListComponent implements OnDestroy {
  private readonly destroy$ = new Subject<void>();

  filters = this.fb.group({
    status: ['' as string | null],
    technician: [''],
    specialty: [''],
    client: [''],
    document: [''],
    dateFrom: [null as Date | null],
    dateTo: [null as Date | null]
  });

  rows: Order[] = [];
  totalCount = 0;
  page = 1;
  pageSize = 10;
  sortField = 'id';
  sortOrder: 1 | -1 = -1;
  loading = false;

  statusOptions$ = this.catalogs.getOrderStatuses().pipe(
    map(res => {
      if (Array.isArray(res) && res.length && typeof res[0] === 'string') {
        return (res as string[]).map(s => ({ value: s, label: s }));
      }
      return res as CatalogItem[];
    }),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  constructor(
    private fb: FormBuilder,
    private api: OrdersService,
    private catalogs: CatalogsService,
    private notify: NotifyService,
    private confirm: ConfirmationService
  ) {
    this.filters.valueChanges
      .pipe(
        debounceTime(400),
        distinctUntilChanged((a, b) => JSON.stringify(a) === JSON.stringify(b)),
        takeUntil(this.destroy$)
      )
      .subscribe(() => this.load(1));

    this.load(1);
  }

  reload(): void {
    this.load(this.page);
  }

  clearFilters(): void {
    this.filters.reset({
      status: null,
      technician: '',
      specialty: '',
      client: '',
      document: '',
      dateFrom: null,
      dateTo: null
    });
  }

  onLazyLoad(e: any): void {
    const first = e.first ?? 0;
    const rows = e.rows ?? this.pageSize;
    this.pageSize = rows;
    this.page = Math.floor(first / rows) + 1;

    if (e.sortField) this.sortField = e.sortField;
    if (e.sortOrder) this.sortOrder = e.sortOrder;

    this.load(this.page);
  }

  confirmDelete(o: Order): void {
    this.confirm.confirm({
      header: 'Confirmar eliminación',
      message: `Eliminar la orden #${o.id}?`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Eliminar',
      rejectLabel: 'Cancelar',
      accept: () => {
        this.api.delete(o.id).subscribe({
          next: () => {
            this.notify.success('Eliminada', `Orden #${o.id} eliminada`);
            this.load(1);
          },
          error: err => this.notify.fromHttp(err)
        });
      }
    });
  }

  setStatus(o: Order, status: OrderStatus): void {
    this.api.changeStatus(o.id, status).subscribe({
      next: () => {
        this.notify.success('Actualizada', `Estado cambiado a ${status}`);
        this.load(this.page);
      },
      error: err => this.notify.fromHttp(err)
    });
  }

  private load(page: number): void {
    this.loading = true;

    const v = this.filters.getRawValue();

    this.api
      .list({
        page,
        pageSize: this.pageSize,
        sortField: this.sortField,
        sortOrder: this.sortOrder,
        status: v.status || undefined,
        technician: v.technician || undefined,
        specialty: v.specialty || undefined,
        client: v.client || undefined,
        document: v.document || undefined,
        dateFrom: v.dateFrom ? v.dateFrom.toISOString() : undefined,
        dateTo: v.dateTo ? v.dateTo.toISOString() : undefined
      })
      .subscribe({
        next: res => {
          if (Array.isArray(res)) {
            this.rows = res;
            this.totalCount = res.length;
          } else {
            const paged = res as PagedResult<Order>;
            this.rows = paged.items;
            this.totalCount = paged.totalCount;
          }
          this.page = page;
        },
        error: err => this.notify.fromHttp(err),
        complete: () => {
          this.loading = false;
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
