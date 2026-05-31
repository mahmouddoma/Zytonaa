import { Routes } from '@angular/router';
import { HomeComponentComponent } from './Feature/home-component/home-component.component';
import { AboutComponentComponent } from './Feature/about-component/about-component.component';
import { ProductsComponentComponent } from './Feature/products-component/products-component.component';
import { NewsComponentComponent } from './Feature/news-component/news-component.component';
import { ContactComponentComponent } from './Feature/contact-component/contact-component.component';
import { adminGuard } from './shared/guards/admin.guard';
import { permissionGuard } from './shared/guards/permission.guard';

export const routes: Routes = [
  {
    path: '',
    component: HomeComponentComponent,
    title: 'Zytonaa | Home',
  },
  {
    path: 'about',
    component: AboutComponentComponent,
    title: 'Zytonaa | About',
  },
  {
    path: 'products',
    component: ProductsComponentComponent,
    title: 'Zytonaa | Products',
  },
  {
    path: 'news',
    component: NewsComponentComponent,
    title: 'Zytonaa | News',
  },
  {
    path: 'contact',
    component: ContactComponentComponent,
    title: 'Zytonaa | Contact',
  },
  {
    path: 'admin/login',
    loadComponent: () =>
      import('./Feature/admin/admin-login/admin-login.component').then(
        (m) => m.AdminLoginComponent
      ),
    title: 'Zytonaa Admin | Login',
  },
  {
    path: 'admin',
    loadComponent: () =>
      import('./Feature/admin/admin-dashboard/admin-dashboard.component').then(
        (m) => m.AdminDashboardComponent
      ),
    canActivate: [adminGuard],
    title: 'Zytonaa Admin',
    children: [
      { path: '', redirectTo: 'overview', pathMatch: 'full' },
      {
        path: 'overview',
        canActivate: [permissionGuard],
        data: { permission: 'dashboard:read' },
        loadComponent: () =>
          import(
            './Feature/admin/admin-overview/admin-overview.component'
          ).then((m) => m.AdminOverviewComponent),
        title: 'Admin | Overview',
      },
      {
        path: 'categories',
        canActivate: [permissionGuard],
        data: { permission: 'content:write' },
        loadComponent: () =>
          import(
            './Feature/admin/admin-categories/admin-categories.component'
          ).then((m) => m.AdminCategoriesComponent),
        title: 'Admin | Categories',
      },
      {
        path: 'products',
        canActivate: [permissionGuard],
        data: { permission: 'content:write' },
        loadComponent: () =>
          import(
            './Feature/admin/admin-products/admin-products.component'
          ).then((m) => m.AdminProductsComponent),
        title: 'Admin | Products',
      },
      {
        path: 'news',
        canActivate: [permissionGuard],
        data: { permission: 'content:write' },
        loadComponent: () =>
          import('./Feature/admin/admin-news/admin-news.component').then(
            (m) => m.AdminNewsComponent
          ),
        title: 'Admin | News',
      },
      {
        path: 'pdfs',
        canActivate: [permissionGuard],
        data: { permission: 'content:write' },
        loadComponent: () =>
          import('./Feature/admin/admin-pdfs/admin-pdfs.component').then(
            (m) => m.AdminPdfsComponent
          ),
        title: 'Admin | PDFs',
      },
      {
        path: 'info',
        canActivate: [permissionGuard],
        data: { permission: 'content:write' },
        loadComponent: () =>
          import('./Feature/admin/admin-info/admin-info.component').then(
            (m) => m.AdminInfoComponent
          ),
        title: 'Admin | Company Info',
      },
      { path: 'pages', redirectTo: 'live-editor', pathMatch: 'full' },
      {
        path: 'live-editor',
        canActivate: [permissionGuard],
        data: { permission: 'content:write' },
        loadComponent: () =>
          import(
            './Feature/admin/admin-live-editor/admin-live-editor.component'
          ).then((m) => m.AdminLiveEditorComponent),
        title: 'Admin | Live Editor',
      },
      {
        path: 'contact-messages',
        canActivate: [permissionGuard],
        data: { permission: 'messages:manage' },
        loadComponent: () =>
          import(
            './Feature/admin/admin-contact-messages/admin-contact-messages.component'
          ).then((m) => m.AdminContactMessagesComponent),
        title: 'Admin | Contact Messages',
      },
      {
        path: 'translations',
        canActivate: [permissionGuard],
        data: { permission: 'translations:manage' },
        loadComponent: () =>
          import(
            './Feature/admin/admin-translations/admin-translations.component'
          ).then((m) => m.AdminTranslationsComponent),
        title: 'Admin | Translations',
      },
      {
        path: 'users',
        canActivate: [permissionGuard],
        data: { permission: 'users:manage' },
        loadComponent: () =>
          import('./Feature/admin/admin-users/admin-users.component').then(
            (m) => m.AdminUsersComponent
          ),
        title: 'Admin | Users',
      },
      {
        path: 'audit-logs',
        canActivate: [permissionGuard],
        data: { permission: 'audit:read' },
        loadComponent: () =>
          import(
            './Feature/admin/admin-audit-logs/admin-audit-logs.component'
          ).then((m) => m.AdminAuditLogsComponent),
        title: 'Admin | Audit Logs',
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
