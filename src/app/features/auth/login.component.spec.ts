import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { LoginComponent } from './login.component';
import { AuthService } from '../../core/auth/auth.service';
import { NotifyService } from '../../core/api/notify.service';

describe('LoginComponent', () => {
  it('does not submit when form is invalid', () => {
    const authStub = { login: jasmine.createSpy('login'), loadMe: jasmine.createSpy('loadMe') };

    TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        { provide: AuthService, useValue: authStub },
        { provide: NotifyService, useValue: { success: () => void 0, fromHttp: () => void 0 } },
        { provide: Router, useValue: { navigateByUrl: () => void 0 } }
      ]
    });

    const fixture = TestBed.createComponent(LoginComponent);
    const cmp = fixture.componentInstance;

    cmp.submit();
    expect(authStub.login).not.toHaveBeenCalled();
  });

  it('submits login and navigates to /app on success', () => {
    const authStub = {
      login: jasmine.createSpy('login').and.returnValue(of({ token: 't' })),
      loadMe: jasmine.createSpy('loadMe').and.returnValue(of({ id: 1, username: 'u', role: 'Admin' }))
    };
    const routerStub = { navigateByUrl: jasmine.createSpy('navigateByUrl') };
    const notifyStub = { success: jasmine.createSpy('success'), fromHttp: jasmine.createSpy('fromHttp') };

    TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        { provide: AuthService, useValue: authStub },
        { provide: NotifyService, useValue: notifyStub },
        { provide: Router, useValue: routerStub }
      ]
    });

    const fixture = TestBed.createComponent(LoginComponent);
    const cmp = fixture.componentInstance;

    cmp.form.setValue({ username: 'u', password: 'p' });
    cmp.submit();

    expect(authStub.login).toHaveBeenCalledWith({ username: 'u', password: 'p' });
    expect(notifyStub.success).toHaveBeenCalled();
    expect(routerStub.navigateByUrl).toHaveBeenCalledWith('/app');
  });

  it('shows backend error and stops loading on error', () => {
    const authStub = {
      login: jasmine.createSpy('login').and.returnValue(throwError(() => ({ status: 400 }))),
      loadMe: jasmine.createSpy('loadMe')
    };
    const notifyStub = { success: jasmine.createSpy('success'), fromHttp: jasmine.createSpy('fromHttp') };

    TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        { provide: AuthService, useValue: authStub },
        { provide: NotifyService, useValue: notifyStub },
        { provide: Router, useValue: { navigateByUrl: () => void 0 } }
      ]
    });

    const fixture = TestBed.createComponent(LoginComponent);
    const cmp = fixture.componentInstance;

    cmp.form.setValue({ username: 'u', password: 'p' });
    cmp.submit();

    expect(notifyStub.fromHttp).toHaveBeenCalled();
    expect(cmp.loading).toBeFalse();
  });
});
