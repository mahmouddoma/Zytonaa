import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../environments/environment';
import { ToastService } from '../services/toast/toast.service';
import { adminToastInterceptor } from './admin-toast.interceptor';
import { toBackendAssetUrl } from '../utils/api-url';

describe('admin response notifications', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideHttpClient(withInterceptors([adminToastInterceptor])), provideHttpClientTesting()] }));

  it('shows server error text once and propagates the error', () => {
    const client = TestBed.inject(HttpClient);
    let status = 0;
    client.get(`${environment.apiUrl}/admin/pdfs`).subscribe({ error: e => status = e.status });
    TestBed.inject(HttpTestingController).expectOne(`${environment.apiUrl}/admin/pdfs`).flush({ message: 'Server error' }, { status: 500, statusText: 'Error' });
    expect(status).toBe(500);
    expect(TestBed.inject(ToastService).items().map(item => item.message)).toEqual(['Server error']);
  });

  it('notifies on mutations and leaves regular reads silent', () => {
    const client = TestBed.inject(HttpClient);
    const http = TestBed.inject(HttpTestingController);
    client.get(`${environment.apiUrl}/admin/pdfs`).subscribe();
    http.expectOne(`${environment.apiUrl}/admin/pdfs`).flush([]);
    expect(TestBed.inject(ToastService).items()).toHaveLength(0);
    client.put(`${environment.apiUrl}/admin/pdfs/1`, {}).subscribe();
    http.expectOne(`${environment.apiUrl}/admin/pdfs/1`).flush({ message: 'Updated' });
    expect(TestBed.inject(ToastService).items()[0].message).toBe('Updated');
  });

  it('resolves the legacy seed logo without changing other uploads', () => {
    expect(toBackendAssetUrl('/uploads/seed/logo.jpg')).toBe('assets/images/logo.jpg');
    expect(toBackendAssetUrl('/uploads/images/custom.jpg')).toContain('/uploads/images/custom.jpg');
  });
});
