import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminLoginComponent } from './admin-login.component';
import { appTestProviders } from '../../../testing/test-providers';
import { HttpTestingController } from '@angular/common/http/testing';
import { environment } from '../../../../environments/environment';

describe('AdminLoginComponent', () => {
  let component: AdminLoginComponent;
  let fixture: ComponentFixture<AdminLoginComponent>;
  let locksDescriptor: PropertyDescriptor | undefined;

  beforeEach(async () => {
    locksDescriptor = Object.getOwnPropertyDescriptor(navigator, 'locks');
    Object.defineProperty(navigator, 'locks', { configurable: true, value: { request: (_name: string, callback: () => Promise<unknown>) => callback() } });
    await TestBed.configureTestingModule({
      imports: [AdminLoginComponent],
      providers: appTestProviders,
    }).compileComponents();

    fixture = TestBed.createComponent(AdminLoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    if (locksDescriptor) Object.defineProperty(navigator, 'locks', locksDescriptor);
    else delete (navigator as unknown as Record<string, unknown>)['locks'];
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('toggles password visibility without submitting the form', () => {
    const input = fixture.nativeElement.querySelector('#password') as HTMLInputElement;
    const button = fixture.nativeElement.querySelector('.toggle-password') as HTMLButtonElement;
    expect(input.type).toBe('password');
    button.click();
    fixture.detectChanges();
    expect(input.type).toBe('text');
    expect(button.getAttribute('aria-pressed')).toBe('true');
  });

  it('reports a connection error separately from wrong credentials', async () => {
    const http = TestBed.inject(HttpTestingController);
    component.username = 'admin';
    component.password = 'password';
    component.onSubmit();
    http.expectOne(`${environment.apiUrl}/auth/login`).error(new ProgressEvent('error'));
    await fixture.whenStable();
    expect(component.errorMessage).toContain(component.languageService.language === 'ar' ? 'الاتصال' : 'server');
  });

  it('requires changing the temporary password before completing login', async () => {
    const http = TestBed.inject(HttpTestingController);
    component.username = 'admin';
    component.password = 'temporary-password';
    component.onSubmit();
    http.expectOne(`${environment.apiUrl}/auth/login`).flush({ requiresPasswordChange: true, accessToken: 'limited-token' });
    await fixture.whenStable();
    expect(component.changeRequired).toBe(true);
    expect(localStorage.getItem('auth_token')).toBeNull();
    component.newPassword = 'new-password-123';
    component.confirmPassword = 'new-password-123';
    component.onSubmit();
    const change = http.expectOne(`${environment.apiUrl}/auth/change-initial-password`);
    expect(change.request.headers.get('Authorization')).toBe('Bearer limited-token');
    expect(change.request.body.newPassword).toBe('new-password-123');
    change.flush({ accessToken: 'regular-token', expiresInSeconds: 900, user: { id: '1', email: 'test@example.com', displayName: 'Test', roleName: 'Admin', permissions: [] } });
    await fixture.whenStable();
    expect(JSON.parse(localStorage.getItem('auth_token')!)).toBe('regular-token');
    localStorage.removeItem('auth_token');
  });
});
