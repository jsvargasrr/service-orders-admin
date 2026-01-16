import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CatalogsService } from './catalogs.service';

describe('CatalogsService', () => {
  let service: CatalogsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HttpClientTestingModule] });
    service = TestBed.inject(CatalogsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('caches order statuses (single HTTP call for multiple subscribers)', () => {
    let a: any;
    let b: any;

    service.getOrderStatuses().subscribe(v => (a = v));
    service.getOrderStatuses().subscribe(v => (b = v));

    const req = httpMock.expectOne(r => r.url.endsWith('/catalogs/order-statuses'));
    expect(req.request.method).toBe('GET');

    const payload = [{ value: 'Pending', label: 'Pending' }];
    req.flush(payload);

    expect(a).toEqual(payload);
    expect(b).toEqual(payload);
  });
});
