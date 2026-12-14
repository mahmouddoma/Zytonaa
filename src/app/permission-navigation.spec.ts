import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivationEnd, CanActivateFn, Router, RouterOutlet, Routes, provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { permissionGuard } from './shared/guards/permission.guard';
import { AuthService } from './shared/services/auth/auth.service';

@Component({selector: 'test-shell', standalone: true, imports: [RouterOutlet], template: '<router-outlet />'}) class Shell {}
@Component({selector: 'test-page', standalone: true, template: 'page'}) class Page {}

describe('permission navigation with application route metadata', () => {
  let router: Router;
  let auth: { logged: boolean; permissions: string[]; isLoggedIn: () => boolean; hasPermission: (p: string) => boolean };
  let attempts: number;
  let activated: string[];
  beforeEach(() => {
    attempts = 0;
    activated = [];
    auth = { logged: true, permissions: [], isLoggedIn() { return this.logged; }, hasPermission(p) { return this.permissions.includes(p); } };
    const bounded: CanActivateFn = (route, state) => ++attempts > 8 ? false : permissionGuard(route, state);
    const stub = (input: Routes): Routes => input.map(r => ({ ...r, ...(r.loadComponent ? {loadComponent: undefined, component: r.path === 'admin' || r.path === '' ? Shell : Page} : {}), ...(r.canActivate ? {canActivate: r.canActivate.map(g => g === permissionGuard ? bounded : g)} : {}), ...(r.children ? {children: stub(r.children)} : {}) }));
    TestBed.configureTestingModule({providers: [provideRouter(stub(routes)), {provide: AuthService, useValue: auth}]});
    router = TestBed.inject(Router);
    router.events.subscribe(event => { if (event instanceof ActivationEnd && event.snapshot.routeConfig?.path) activated.push(event.snapshot.routeConfig.path); });
  });
  afterEach(() => router.dispose());
  async function navigate(url: string, expected: string) {
    await router.navigateByUrl(url).catch(() => false);
    await new Promise(resolve => setTimeout(resolve, 30));
    expect(router.url).toBe(expected);
    expect(attempts).toBeLessThan(9);
  }
  it('allows overview with dashboard permission', async () => { auth.permissions = ['dashboard:read']; await navigate('/admin/overview', '/admin/overview'); });
  it('redirects forbidden routes to the first permitted sidebar route', async () => { auth.permissions = ['content:write']; await navigate('/admin/users', '/admin/categories'); });
  it('redirects direct overview without dashboard permission', async () => { auth.permissions = ['messages:manage']; await navigate('/admin/overview', '/admin/contact-messages'); });
  it('terminates when no feature permission is present', async () => { await navigate('/admin/overview', '/admin/access-denied'); });
  it('allows direct permitted routes', async () => { auth.permissions = ['content:write']; await navigate('/admin/products', '/admin/products'); });
  it('handles the default admin route', async () => { auth.permissions = ['content:write']; await navigate('/admin', '/admin/categories'); });
  it('preserves unauthenticated login redirect', async () => { auth.logged = false; await navigate('/admin/products', '/admin/login'); });
  it('does not activate forbidden components across repeated navigations', async () => {
    auth.permissions = ['content:write'];
    await navigate('/admin/users', '/admin/categories');
    await navigate('/admin/products', '/admin/products');
    await navigate('/admin/users', '/admin/categories');
    expect(activated).not.toContain('users');
  });
  it('keeps the existing wildcard behavior for unknown admin routes', async () => { await navigate('/admin/unknown', '/'); });
  it('keeps access denied behind the admin authentication guard', async () => { auth.logged = false; await navigate('/admin/access-denied', '/admin/login'); });
});
