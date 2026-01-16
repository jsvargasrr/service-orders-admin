import { TestBed } from '@angular/core/testing';
import { TokenStorageService } from './token-storage.service';

describe('TokenStorageService', () => {
  let s: TokenStorageService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    s = TestBed.inject(TokenStorageService);
    localStorage.clear();
  });

  it('persists, reads and clears token', () => {
    s.setToken('abc');
    expect(s.getToken()).toBe('abc');
    s.clear();
    expect(s.getToken()).toBeNull();
  });
});
