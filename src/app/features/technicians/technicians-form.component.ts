import { NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { NotifyService } from '../../core/api/notify.service';
import { TechniciansService, Technician } from './technicians.service';

@Component({
  selector: 'app-technicians-form',
  standalone: true,
  imports: [NgIf, ReactiveFormsModule, ButtonModule, CardModule, InputTextModule, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './technicians-form.component.html'
})

export class TechniciansFormComponent {
  loading = false;
  isEdit = false;
  id?: number;

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required]],
    specialty: ['', [Validators.required]],
    email: [''],
    phone: ['']
  });

  constructor(
    private fb: FormBuilder,
    private api: TechniciansService,
    private notify: NotifyService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEdit = true;
      this.id = Number(idParam);
      this.api.getById(this.id).subscribe({
        next: t => this.form.patchValue(t),
        error: err => this.notify.fromHttp(err)
      });
    }
  }

  save(): void {
    if (this.form.invalid || this.loading) return;

    this.loading = true;
    const payload = this.form.getRawValue();

    const req = this.isEdit && this.id
      ? this.api.update(this.id, payload as Omit<Technician, 'id'>)
      : this.api.create(payload as Omit<Technician, 'id'>);

    req.subscribe({
      next: () => {
        this.notify.success('Guardado', 'Cambios guardados');
        this.router.navigateByUrl('/app/technicians');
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
    this.router.navigateByUrl('/app/technicians');
  }
}
