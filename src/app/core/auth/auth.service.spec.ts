import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AuthService } from './auth.service';
import { TokenStorageService } from './token-storage.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  let tokens: TokenStorageService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
    tokens = TestBed.inject(TokenStorageService);
    localStorage.clear();
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('login stores token in storage', () => {
    service.login({ username: 'u', password: 'p' }).subscribe(res => {
      expect(res.token).toBe('jwt');
    });

    const req = httpMock.expectOne(r => r.url.endsWith('/auth/login'));
    expect(req.request.method).toBe('POST');
    req.flush({ token: 'jwt' });

    expect(tokens.getToken()).toBe('jwt');
  });

  it('loadMe updates user$ stream', done => {
    const expected = { id: 1, username: 'u', role: 'Admin' };

    service.user$.subscribe(u => {
      if (!u) return;
      expect(u).toEqual(expected);
      done();
    });

    service.loadMe().subscribe();

    const req = httpMock.expectOne(r => r.url.endsWith('/auth/me'));
    expect(req.request.method).toBe('GET');
    req.flush(expected);
  });
});
