export interface AdminNavItem {
  labelKey: string;
  icon: string;
  route: string;
  permission?: string;
  exact?: boolean;
}

export interface AdminNavGroup {
  labelKey: string;
  items: AdminNavItem[];
}

export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    labelKey: 'adminNavDashboard',
    items: [
      {
        labelKey: 'adminOverview',
        icon: 'bi-speedometer2',
        route: '/admin/overview',
        permission: 'dashboard:read',
        exact: true,
      },
    ],
  },
  {
    labelKey: 'adminNavContent',
    items: [
      {
        labelKey: 'adminCategories',
        icon: 'bi-grid',
        route: '/admin/categories',
        permission: 'content:write',
      },
      {
        labelKey: 'adminProducts',
        icon: 'bi-box-seam',
        route: '/admin/products',
        permission: 'content:write',
      },
      {
        labelKey: 'adminNews',
        icon: 'bi-newspaper',
        route: '/admin/news',
        permission: 'content:write',
      },
      {
        labelKey: 'adminPdfs',
        icon: 'bi-file-earmark-pdf',
        route: '/admin/pdfs',
        permission: 'content:write',
      },
    ],
  },
  {
    labelKey: 'adminNavWebsite',
    items: [
      {
        labelKey: 'adminCompanyInfo',
        icon: 'bi-building',
        route: '/admin/info',
        permission: 'content:write',
      },
      {
        labelKey: 'adminLiveEditor',
        icon: 'bi-pencil-square',
        route: '/admin/live-editor',
        permission: 'content:write',
      },
    ],
  },
  {
    labelKey: 'adminNavCommunication',
    items: [
      {
        labelKey: 'adminMessages',
        icon: 'bi-chat-left-text',
        route: '/admin/contact-messages',
        permission: 'messages:manage',
      },
    ],
  },
  {
    labelKey: 'adminNavSystem',
    items: [
      {
        labelKey: 'adminUsers',
        icon: 'bi-person-gear',
        route: '/admin/users',
        permission: 'users:manage',
      },
      {
        labelKey: 'adminAuditLogs',
        icon: 'bi-shield-check',
        route: '/admin/audit-logs',
        permission: 'audit:read',
      },
    ],
  },
];
