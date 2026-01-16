import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { AuthService } from '../../core/auth/auth.service';
import { NotifyService } from '../../core/api/notify.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [NgIf, ReactiveFormsModule, CardModule, InputTextModule, PasswordModule, ButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './login.component.html'
})

export class LoginComponent {
  loading = false;

  form = this.fb.nonNullable.group({
    username: ['', [Validators.required]],
    password: ['', [Validators.required]]
  });

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private notify: NotifyService,
    private router: Router
  ) {}

  submit(): void {
    if (this.form.invalid || this.loading) return;

    this.loading = true;

    this.auth.login(this.form.getRawValue()).subscribe({
      next: () => {
        this.auth.loadMe().subscribe({ error: () => void 0 });
        this.notify.success('Bienvenido', 'Sesión iniciada correctamente');
        this.router.navigateByUrl('/app');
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
}
