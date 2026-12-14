import { Routes } from '@angular/router';
import { adminGuard } from './shared/guards/admin.guard';
import { permissionGuard } from './shared/guards/permission.guard';

export const routes: Routes = [
  {
    path: 'admin/login',
    loadComponent: () =>
      import('./Feature/admin/admin-login/admin-login.component').then(
        (m) => m.AdminLoginComponent,
      ),
    title: 'Zytonaa Admin | Login',
  },
  {
    path: 'admin',
    loadComponent: () =>
      import('./Feature/admin/layout/admin-layout/admin-layout.component').then(
        (m) => m.AdminLayoutComponent,
      ),
    canActivate: [adminGuard],
    title: 'Zytonaa Admin',
    data: { adminTitleKey: 'adminSiteManagement' },
    children: [
      { path: '', redirectTo: 'overview', pathMatch: 'full' },
      {
        path: 'access-denied',
        loadComponent: () => import('./Feature/admin/access-denied.component').then((m) => m.AccessDeniedComponent),
        title: 'Admin | Access Denied',
      },
      {
        path: 'overview',
        canActivate: [permissionGuard],
        data: {
          permission: 'dashboard:read',
          adminTitleKey: 'adminOverview',
          adminGroupKey: 'adminNavDashboard',
        },
        loadComponent: () =>
          import('./Feature/admin/admin-overview/admin-overview.component').then(
            (m) => m.AdminOverviewComponent,
          ),
        title: 'Admin | Overview',
      },
      {
        path: 'categories',
        canActivate: [permissionGuard],
        data: {
          permission: 'content:write',
          adminTitleKey: 'adminCategories',
          adminGroupKey: 'adminNavContent',
        },
        loadComponent: () =>
          import('./Feature/admin/admin-categories/admin-categories.component').then(
            (m) => m.AdminCategoriesComponent,
          ),
        title: 'Admin | Categories',
      },
      {
        path: 'products',
        canActivate: [permissionGuard],
        data: {
          permission: 'content:write',
          adminTitleKey: 'adminProducts',
          adminGroupKey: 'adminNavContent',
        },
        loadComponent: () =>
          import('./Feature/admin/admin-products/admin-products.component').then(
            (m) => m.AdminProductsComponent,
          ),
        title: 'Admin | Products',
      },
      {
        path: 'news',
        canActivate: [permissionGuard],
        data: {
          permission: 'content:write',
          adminTitleKey: 'adminNews',
          adminGroupKey: 'adminNavContent',
        },
        loadComponent: () =>
          import('./Feature/admin/admin-news/admin-news.component').then(
            (m) => m.AdminNewsComponent,
          ),
        title: 'Admin | News',
      },
      {
        path: 'pdfs',
        canActivate: [permissionGuard],
        data: {
          permission: 'content:write',
          adminTitleKey: 'adminPdfs',
          adminGroupKey: 'adminNavContent',
        },
        loadComponent: () =>
          import('./Feature/admin/admin-pdfs/admin-pdfs.component').then(
            (m) => m.AdminPdfsComponent,
          ),
        title: 'Admin | PDFs',
      },
      {
        path: 'info',
        canActivate: [permissionGuard],
        data: {
          permission: 'content:write',
          adminTitleKey: 'adminCompanyInfo',
          adminGroupKey: 'adminNavWebsite',
        },
        loadComponent: () =>
          import('./Feature/admin/admin-info/admin-info.component').then(
            (m) => m.AdminInfoComponent,
          ),
        title: 'Admin | Company Info',
      },
      { path: 'pages', redirectTo: 'live-editor', pathMatch: 'full' },
      {
        path: 'live-editor',
        canActivate: [permissionGuard],
        data: {
          permission: 'content:write',
          adminTitleKey: 'adminLiveEditor',
          adminGroupKey: 'adminNavWebsite',
        },
        loadComponent: () =>
          import('./Feature/admin/admin-live-editor/admin-live-editor.component').then(
            (m) => m.AdminLiveEditorComponent,
          ),
        title: 'Admin | Live Editor',
      },
      {
        path: 'contact-messages',
        canActivate: [permissionGuard],
        data: {
          permission: 'messages:manage',
          adminTitleKey: 'adminMessages',
          adminGroupKey: 'adminNavCommunication',
        },
        loadComponent: () =>
          import('./Feature/admin/admin-contact-messages/admin-contact-messages.component').then(
            (m) => m.AdminContactMessagesComponent,
          ),
        title: 'Admin | Contact Messages',
      },
      { path: 'translations', redirectTo: 'overview', pathMatch: 'full' },
      {
        path: 'users',
        canActivate: [permissionGuard],
        data: {
          permission: 'users:manage',
          adminTitleKey: 'adminUsers',
          adminGroupKey: 'adminNavSystem',
        },
        loadComponent: () =>
          import('./Feature/admin/admin-users/admin-users.component').then(
            (m) => m.AdminUsersComponent,
          ),
        title: 'Admin | Users',
      },
      {
        path: 'audit-logs',
        canActivate: [permissionGuard],
        data: {
          permission: 'audit:read',
          adminTitleKey: 'adminAuditLogs',
          adminGroupKey: 'adminNavSystem',
        },
        loadComponent: () =>
          import('./Feature/admin/admin-audit-logs/admin-audit-logs.component').then(
            (m) => m.AdminAuditLogsComponent,
          ),
        title: 'Admin | Audit Logs',
      },
    ],
  },
  {
    path: '',
    loadComponent: () =>
      import('./layouts/public-layout/public-layout.component').then(
        (m) => m.PublicLayoutComponent,
      ),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./Feature/public-landing/public-landing.component').then(
            (m) => m.PublicLandingComponent,
          ),
        data: { section: 'home' },
        title: 'Zytonaa | Home',
      },
      {
        path: 'about',
        loadComponent: () =>
          import('./Feature/public-landing/public-landing.component').then(
            (m) => m.PublicLandingComponent,
          ),
        data: { section: 'about' },
        title: 'Zytonaa | About',
      },
      {
        path: 'products',
        loadComponent: () =>
          import('./Feature/public-landing/public-landing.component').then(
            (m) => m.PublicLandingComponent,
          ),
        data: { section: 'products' },
        title: 'Zytonaa | Products',
      },
      {
        path: 'news',
        loadComponent: () =>
          import('./Feature/public-landing/public-landing.component').then(
            (m) => m.PublicLandingComponent,
          ),
        data: { section: 'news' },
        title: 'Zytonaa | News',
      },
      {
        path: 'contact',
        loadComponent: () =>
          import('./Feature/public-landing/public-landing.component').then(
            (m) => m.PublicLandingComponent,
          ),
        data: { section: 'contact' },
        title: 'Zytonaa | Contact',
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
