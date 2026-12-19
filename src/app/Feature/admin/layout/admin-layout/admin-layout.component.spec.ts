import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminLayoutComponent } from './admin-layout.component';
import { appTestProviders } from '../../../../testing/test-providers';
import { AuthService } from '../../../../shared/services/auth/auth.service';
import { AdminDashboardService } from '../../../../shared/services/dashboard/admin-dashboard.service';
import { HttpTestingController } from '@angular/common/http/testing';
import { environment } from '../../../../../environments/environment';

function stubMatchMedia(matches: boolean): void {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: (query: string) => ({
      matches,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }),
  });
}

describe('AdminLayoutComponent (Phase 1 Shell & Navigation)', () => {
  let fixture: ComponentFixture<AdminLayoutComponent>;
  let component: AdminLayoutComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminLayoutComponent],
      providers: appTestProviders,
    }).compileComponents();

    const auth = TestBed.inject(AuthService);
    vi.spyOn(auth, 'hasPermission').mockReturnValue(true);
    vi.spyOn(auth, 'getStoredUser').mockReturnValue({
      id: 'u1',
      email: 'admin@zytonaa.com',
      displayName: 'Zytonaa Admin',
      roleName: 'SuperAdmin',
      permissions: ['dashboard:read', 'messages:manage'],
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    document.body.style.overflow = '';
  });

  it('uses drawer mode on tablet widths, starts closed, and closes on Escape', () => {
    stubMatchMedia(true);
    fixture = TestBed.createComponent(AdminLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.isDrawerMode).toBe(true);
    expect(component.isSidebarOpen).toBe(false);

    component.toggleSidebar();
    fixture.detectChanges();
    expect(component.isSidebarOpen).toBe(true);
    expect(fixture.nativeElement.querySelector('.sidebar-backdrop.is-visible')).toBeTruthy();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(component.isSidebarOpen).toBe(false);
    expect(fixture.nativeElement.querySelector('.sidebar-backdrop.is-visible')).toBeNull();
  });

  it('shows unread messages badge capped at 99+ and opens account menu without logging out', () => {
    stubMatchMedia(false);
    const auth = TestBed.inject(AuthService);
    const logoutSpy = vi.spyOn(auth, 'logout').mockImplementation(() => {});

    fixture = TestBed.createComponent(AdminLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const http = TestBed.inject(HttpTestingController);
    http.expectOne(`${environment.apiUrl}/admin/dashboard/overview`).flush({
      categoriesCount: 4,
      productsCount: 6,
      newsCount: 1,
      pdfsCount: 4,
      contactMessagesCount: 120,
      newContactMessagesCount: 105,
      liveEditsCount: 0,
      translationsCount: 0,
      generatedAtUtc: '',
    });
    fixture.detectChanges();

    const badge = fixture.nativeElement.querySelector('.nav-badge') as HTMLElement | null;
    expect(badge?.textContent?.trim()).toBe('99+');

    const accountBtn = fixture.nativeElement.querySelector('.user-btn') as HTMLButtonElement;
    accountBtn.click();
    fixture.detectChanges();

    expect(logoutSpy).not.toHaveBeenCalled();
    const menu = fixture.nativeElement.querySelector('#admin-account-menu') as HTMLElement | null;
    expect(menu).toBeTruthy();
    expect(menu?.textContent).toContain('admin@zytonaa.com');

    const logoutItem = fixture.nativeElement.querySelector('.dropdown-item-danger') as HTMLButtonElement;
    logoutItem.click();
    expect(logoutSpy).toHaveBeenCalledTimes(1);
    expect(TestBed.inject(AdminDashboardService).currentNewMessagesCount).toBe(105);
  });
});
