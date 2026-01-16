import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse, HttpRequest } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { Router, provideRouter } from '@angular/router';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';

describe('authInterceptor', () => {
  it('adds Authorization header when token exists and request is not /auth/login', done => {
    const authStub = { token: 't', logout: jasmine.createSpy('logout') };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authStub }
      ]
    });

    const req = new HttpRequest('GET', 'http://localhost:5000/orders');

    TestBed.runInInjectionContext(() => {
      authInterceptor(req, nextReq => {
        expect(nextReq.headers.get('Authorization')).toBe('Bearer t');
        return of({} as any);
      }).subscribe({
        next: () => {
          expect(authStub.logout).not.toHaveBeenCalled();
          done();
        }
      });
    });
  });

  it('does not attach Authorization header to /auth/login', done => {
    const authStub = { token: 't', logout: jasmine.createSpy('logout') };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authStub }
      ]
    });

    const req = new HttpRequest('POST', 'http://localhost:5000/auth/login');

    TestBed.runInInjectionContext(() => {
      authInterceptor(req, nextReq => {
        expect(nextReq.headers.has('Authorization')).toBeFalse();
        return of({} as any);
      }).subscribe({
        next: () => done()
      });
    });
  });

  it('on 401 triggers logout and navigates to /login', done => {
    const authStub = { token: 't', logout: jasmine.createSpy('logout') };
    const routerStub = { navigateByUrl: jasmine.createSpy('navigateByUrl') };

    TestBed.configureTestingModule({
      providers: [
        { provide: Router, useValue: routerStub },
        { provide: AuthService, useValue: authStub }
      ]
    });

    const req = new HttpRequest('GET', 'http://localhost:5000/orders');

    TestBed.runInInjectionContext(() => {
      authInterceptor(req, () =>
        throwError(() => new HttpErrorResponse({ status: 401, statusText: 'Unauthorized' }))
      ).subscribe({
        error: () => {
          expect(authStub.logout).toHaveBeenCalled();
          expect(routerStub.navigateByUrl).toHaveBeenCalledWith('/login');
          done();
        }
      });
    });
  });
});
