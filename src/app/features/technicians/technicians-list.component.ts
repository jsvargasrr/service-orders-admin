import { AsyncPipe, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnDestroy } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { NotifyService } from '../../core/api/notify.service';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { PagedResult, Technician, TechniciansService } from './technicians.service';

@Component({
  selector: 'app-technicians-list',
  standalone: true,
  imports: [NgIf, AsyncPipe, ReactiveFormsModule, RouterLink, ButtonModule, InputTextModule, TableModule, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './technicians-list.component.html'
})

export class TechniciansListComponent implements OnDestroy {
  private readonly destroy$ = new Subject<void>();

  filters = this.fb.nonNullable.group({
    search: ['']
  });

  rows: Technician[] = [];
  totalCount = 0;
  page = 1;
  pageSize = 10;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private api: TechniciansService,
    private notify: NotifyService,
    private confirm: ConfirmationService
  ) {
    this.filters.controls.search.valueChanges
      .pipe(debounceTime(350), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe(() => this.load(1));

    this.load(1);
  }

  reload(): void {
    this.load(this.page);
  }

  onLazyLoad(e: any): void {
    const first = e.first ?? 0;
    const rows = e.rows ?? this.pageSize;
    this.pageSize = rows;
    this.page = Math.floor(first / rows) + 1;
    this.load(this.page);
  }

  confirmDelete(t: Technician): void {
    this.confirm.confirm({
      header: 'Confirmar eliminación',
      message: `Eliminar al técnico "${t.name}"?`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Eliminar',
      rejectLabel: 'Cancelar',
      accept: () => {
        this.api.delete(t.id).subscribe({
          next: () => {
            this.notify.success('Eliminado', 'Técnico eliminado');
            this.load(1);
          },
          error: err => this.notify.fromHttp(err)
        });
      }
    });
  }

  private load(page: number): void {
    this.loading = true;

    this.api
      .list({ page, pageSize: this.pageSize, search: this.filters.controls.search.value || undefined })
      .subscribe({
        next: res => {
          if (Array.isArray(res)) {
            this.rows = res;
            this.totalCount = res.length;
          } else {
            const paged = res as PagedResult<Technician>;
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
