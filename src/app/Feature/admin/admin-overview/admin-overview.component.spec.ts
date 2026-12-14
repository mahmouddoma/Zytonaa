import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminOverviewComponent } from './admin-overview.component';
import { appTestProviders } from '../../../testing/test-providers';
import { HttpTestingController } from '@angular/common/http/testing';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../../../shared/services/auth/auth.service';

describe('AdminOverviewComponent', () => {
  let component: AdminOverviewComponent;
  let fixture: ComponentFixture<AdminOverviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminOverviewComponent],
      providers: appTestProviders,
    }).compileComponents();

    fixture = TestBed.createComponent(AdminOverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => { vi.restoreAllMocks(); });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows an error instead of zero counts when the API fails', () => {
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(`${environment.apiUrl}/admin/dashboard/overview`).flush({}, { status: 500, statusText: 'Server error' });
    fixture.detectChanges();
    expect(component.loadError).toBe(true);
    expect(fixture.nativeElement.querySelector('.overview-stats')).toBeNull();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeTruthy();
  });

  it('shows API totals and permitted links without showing unauthorized actions', () => {
    vi.spyOn(TestBed.inject(AuthService), 'hasPermission').mockImplementation(permission => permission === 'messages:manage');
    TestBed.inject(HttpTestingController).expectOne(`${environment.apiUrl}/admin/dashboard/overview`).flush({
      categoriesCount: 4, productsCount: 6, newsCount: 1, pdfsCount: 2,
      contactMessagesCount: 5, newContactMessagesCount: 3, liveEditsCount: 0, translationsCount: 0, generatedAtUtc: ''
    });
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelectorAll('.overview-stat').length).toBe(4);
    expect(root.querySelectorAll('a.overview-stat').length).toBe(0);
    expect(root.querySelector('.message-count strong')?.textContent?.trim()).toBe('3');
    expect(root.querySelector('.quick-actions')).toBeNull();
  });
});
