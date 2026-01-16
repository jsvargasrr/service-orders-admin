import { AsyncPipe, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { CalendarModule } from 'primeng/calendar';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { map, shareReplay } from 'rxjs';
import { NotifyService } from '../../core/api/notify.service';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { Client, ClientsService, PagedResult as PagedClients } from '../clients/clients.service';
import { Technician, TechniciansService, PagedResult as PagedTechs } from '../technicians/technicians.service';
import { CatalogItem, CatalogsService } from './catalogs.service';
import { Order, OrdersService } from './orders.service';

@Component({
  selector: 'app-orders-form',
  standalone: true,
  imports: [
    NgIf,
    AsyncPipe,
    ReactiveFormsModule,
    ButtonModule,
    CardModule,
    InputTextModule,
    InputTextareaModule,
    DropdownModule,
    CalendarModule,
    PageHeaderComponent
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './orders-form.component.html'
})

export class OrdersFormComponent {
  loading = false;
  isEdit = false;
  id?: number;

  form = this.fb.nonNullable.group({
    title: ['', [Validators.required]],
    description: ['', [Validators.required]],
    clientId: [null as number | null, [Validators.required]],
    technicianId: [null as number | null, [Validators.required]],
    scheduledDate: [null as Date | null],
    status: ['Pending' as string]
  });

  clients$ = this.clientsApi.list().pipe(map(res => (Array.isArray(res) ? res : (res as PagedClients<Client>).items)), shareReplay({ bufferSize: 1, refCount: true }));
  technicians$ = this.techApi.list().pipe(map(res => (Array.isArray(res) ? res : (res as PagedTechs<Technician>).items)), shareReplay({ bufferSize: 1, refCount: true }));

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
    private clientsApi: ClientsService,
    private techApi: TechniciansService,
    private notify: NotifyService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEdit = true;
      this.id = Number(idParam);
      this.api.getById(this.id).subscribe({
        next: o => this.patchFromOrder(o),
        error: err => this.notify.fromHttp(err)
      });
    }
  }

  private patchFromOrder(o: Order): void {
    this.form.patchValue({
      title: o.title,
      description: o.description,
      clientId: o.clientId,
      technicianId: o.technicianId,
      status: String(o.status),
      scheduledDate: o.scheduledDate ? new Date(o.scheduledDate) : null
    });
  }

  save(): void {
    if (this.form.invalid || this.loading) return;

    this.loading = true;
    const v = this.form.getRawValue();

    const payload: Omit<Order, 'id'> = {
      title: v.title,
      description: v.description,
      clientId: v.clientId!,
      technicianId: v.technicianId!,
      status: v.status,
      scheduledDate: v.scheduledDate ? v.scheduledDate.toISOString() : undefined
    };

    const req = this.isEdit && this.id ? this.api.update(this.id, payload) : this.api.create(payload);

    req.subscribe({
      next: () => {
        this.notify.success('Guardado', 'Orden guardada');
        this.router.navigateByUrl('/app/orders');
      },
      error: err => {
        this.notify.fromHttp(err);
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      }
    });
  }

  back(): void {
    this.router.navigateByUrl('/app/orders');
  }
}
