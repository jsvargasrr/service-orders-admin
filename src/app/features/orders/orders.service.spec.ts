import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { OrdersService } from './orders.service';

describe('OrdersService', () => {
  let service: OrdersService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HttpClientTestingModule] });
    service = TestBed.inject(OrdersService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('list passes filter and pagination params', () => {
    service.list({ status: 'Pending', page: 2, pageSize: 25, client: 'Acme' }).subscribe();

    const req = httpMock.expectOne(r => r.url.endsWith('/orders'));
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('status')).toBe('Pending');
    expect(req.request.params.get('page')).toBe('2');
    expect(req.request.params.get('pageSize')).toBe('25');
    expect(req.request.params.get('client')).toBe('Acme');

    req.flush({ items: [], totalCount: 0 });
  });

  it('changeStatus calls PATCH with body {status}', () => {
    service.changeStatus(10, 'Done').subscribe();

    const req = httpMock.expectOne(r => r.url.endsWith('/orders/10/status'));
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ status: 'Done' });

    req.flush(null);
  });
});
