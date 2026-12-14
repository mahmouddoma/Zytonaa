import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth/auth.service';
import { ADMIN_NAV_GROUPS } from '../../Feature/admin/layout/admin-nav.config';

export const permissionGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const required = route.data?.['permission'] as string | undefined;

  if (!required) return true;

  if (authService.hasPermission(required)) return true;

  const adminRoutes = router.config.find((entry) => entry.path === 'admin')?.children ?? [];
  for (const item of ADMIN_NAV_GROUPS.flatMap((group) => group.items)) {
    const path = item.route.startsWith('/admin/') ? item.route.slice('/admin/'.length) : '';
    const candidate = adminRoutes.find((entry) => entry.path === path && !entry.redirectTo);
    const permission = candidate?.data?.['permission'];
    if (candidate && typeof permission === 'string' && permission === item.permission && authService.hasPermission(permission)) {
      return router.parseUrl(item.route);
    }
  }
  return router.createUrlTree(['/admin/access-denied']);
};
