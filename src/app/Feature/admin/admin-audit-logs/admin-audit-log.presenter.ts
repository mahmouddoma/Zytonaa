import { AuditLogDto } from '../../../shared/models/admin/admin.models';
import { AppLanguage } from '../../../shared/services/language/language.service';

type AuditStatusClass = 'success' | 'failed' | 'neutral';

interface AuditDetails {
  method?: string | null;
  path?: string | null;
  query?: string | null;
  controller?: string | null;
  action?: string | null;
  statusCode?: number | string | null;
}

interface ResourceCopy {
  module: string;
  target: string;
}

interface Copy {
  admin: string;
  affectedItem: string;
  browser: string;
  changed: string;
  created: string;
  deleted: string;
  failed: string;
  ip: string;
  localDevice: string;
  module: string;
  operation: string;
  result: string;
  statusCode: string;
  succeeded: string;
  system: string;
  updated: string;
  updatedStatus: string;
  viewed: string;
  unknownTarget: string;
  successDescription: (module: string) => string;
  failedDescription: (module: string) => string;
  resources: Record<string, ResourceCopy>;
}

export interface AuditLogView {
  log: AuditLogDto;
  title: string;
  description: string;
  module: string;
  operation: string;
  result: string;
  resultClass: AuditStatusClass;
  ipAddress: string;
  affectedItem: string;
  details: Array<{ label: string; value: string }>;
}

const COPY: Record<AppLanguage, Copy> = {
  ar: {
    admin: 'مدير النظام',
    affectedItem: 'العنصر المتأثر',
    browser: 'المتصفح',
    changed: 'تم تنفيذ تغيير على',
    created: 'تم إنشاء',
    deleted: 'تم حذف',
    failed: 'فشلت',
    ip: 'الجهاز',
    localDevice: 'الجهاز المحلي',
    module: 'القسم',
    operation: 'نوع العملية',
    result: 'النتيجة',
    statusCode: 'حالة العملية',
    succeeded: 'نجحت',
    system: 'النظام',
    updated: 'تم تحديث',
    updatedStatus: 'تم تغيير حالة',
    viewed: 'تم عرض',
    unknownTarget: 'عنصر في النظام',
    successDescription: (module) => `تم تسجيل العملية بنجاح داخل قسم ${module}.`,
    failedDescription: (module) => `تم تسجيل محاولة غير مكتملة داخل قسم ${module}.`,
    resources: {
      audit: { module: 'النظام', target: 'سجل العمليات' },
      category: { module: 'إدارة المحتوى', target: 'فئة' },
      companyInfo: { module: 'معلومات الموقع', target: 'معلومات الشركة' },
      liveEdit: { module: 'معلومات الموقع', target: 'تعديل مباشر' },
      message: { module: 'التواصل', target: 'رسالة تواصل' },
      news: { module: 'إدارة المحتوى', target: 'خبر' },
      pdf: { module: 'إدارة المحتوى', target: 'ملف PDF' },
      product: { module: 'إدارة المحتوى', target: 'منتج' },
      translation: { module: 'النظام', target: 'ترجمة' },
      user: { module: 'النظام', target: 'مدير نظام' },
      auth: { module: 'النظام', target: 'جلسة دخول' },
      unknown: { module: 'النظام', target: 'عنصر في النظام' },
    },
  },
  en: {
    admin: 'Admin user',
    affectedItem: 'Affected item',
    browser: 'Browser',
    changed: 'Changed',
    created: 'Created',
    deleted: 'Deleted',
    failed: 'Failed',
    ip: 'Device',
    localDevice: 'Local device',
    module: 'Module',
    operation: 'Operation',
    result: 'Result',
    statusCode: 'Operation status',
    succeeded: 'Succeeded',
    system: 'System',
    updated: 'Updated',
    updatedStatus: 'Changed status for',
    viewed: 'Viewed',
    unknownTarget: 'system item',
    successDescription: (module) => `The operation was recorded successfully in ${module}.`,
    failedDescription: (module) => `An incomplete operation was recorded in ${module}.`,
    resources: {
      audit: { module: 'System', target: 'audit log' },
      category: { module: 'Content', target: 'category' },
      companyInfo: { module: 'Website', target: 'company information' },
      liveEdit: { module: 'Website', target: 'live edit' },
      message: { module: 'Communication', target: 'contact message' },
      news: { module: 'Content', target: 'news article' },
      pdf: { module: 'Content', target: 'PDF file' },
      product: { module: 'Content', target: 'product' },
      translation: { module: 'System', target: 'translation' },
      user: { module: 'System', target: 'admin user' },
      auth: { module: 'System', target: 'login session' },
      unknown: { module: 'System', target: 'system item' },
    },
  },
};

export function buildAuditLogView(
  log: AuditLogDto,
  language: AppLanguage,
): AuditLogView {
  const copy = COPY[language];
  const details = parseDetails(log.detailsJson);
  const actionParts = parseAction(log.action);
  const method = (details.method || actionParts.method || '').toUpperCase();
  const path = details.path || actionParts.path || '';
  const resource = copy.resources[resolveResourceKey(path, log, details)];
  const operation = resolveOperation(copy, method, path, details.action);
  const status = resolveStatus(copy, details.statusCode);
  const affectedItem = shortValue(log.entityId);

  return {
    log,
    title: `${operation} ${resource.target}`,
    description:
      status.className === 'failed'
        ? copy.failedDescription(resource.module)
        : copy.successDescription(resource.module),
    module: resource.module,
    operation,
    result: status.label,
    resultClass: status.className,
    ipAddress: formatIp(copy, log.ipAddress),
    affectedItem,
    details: [
      { label: copy.module, value: resource.module },
      { label: copy.operation, value: operation },
      { label: copy.result, value: status.label },
      { label: copy.affectedItem, value: affectedItem },
      { label: copy.admin, value: shortValue(log.adminUserId) },
      { label: copy.ip, value: formatIp(copy, log.ipAddress) },
      {
        label: copy.statusCode,
        value: details.statusCode ? String(details.statusCode) : '-',
      },
      {
        label: copy.browser,
        value: details.controller || copy.system,
      },
    ],
  };
}

function parseDetails(detailsJson?: string | null): AuditDetails {
  if (!detailsJson) return {};

  try {
    const parsed = JSON.parse(detailsJson) as AuditDetails;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function parseAction(action: string): { method: string; path: string } {
  const match = action.match(/^([A-Z]+)\s+(.+)$/);
  return {
    method: match?.[1] || '',
    path: match?.[2] || '',
  };
}

function resolveOperation(
  copy: Copy,
  method: string,
  path: string,
  action?: string | null,
): string {
  const value = `${path} ${action || ''}`.toLowerCase();
  if (value.includes('/status')) return copy.updatedStatus;

  switch (method) {
    case 'POST':
      return copy.created;
    case 'PUT':
    case 'PATCH':
      return copy.updated;
    case 'DELETE':
      return copy.deleted;
    case 'GET':
      return copy.viewed;
    default:
      return copy.changed;
  }
}

function resolveStatus(
  copy: Copy,
  statusCode?: string | number | null,
): { label: string; className: AuditStatusClass } {
  const numericStatus = Number(statusCode);
  if (!Number.isFinite(numericStatus)) {
    return { label: copy.succeeded, className: 'neutral' };
  }

  if (numericStatus >= 200 && numericStatus < 400) {
    return { label: `${copy.succeeded} (${numericStatus})`, className: 'success' };
  }

  return { label: `${copy.failed} (${numericStatus})`, className: 'failed' };
}

function resolveResourceKey(
  path: string,
  log: AuditLogDto,
  details: AuditDetails,
): keyof Copy['resources'] {
  const value = `${path} ${log.entityName || ''} ${details.controller || ''}`
    .toLowerCase()
    .replace(/\s+/g, ' ');

  if (value.includes('main-info') || value.includes('maininfo')) return 'companyInfo';
  if (value.includes('live-edits') || value.includes('liveedit')) return 'liveEdit';
  if (value.includes('contact-messages') || value.includes('contactmessage')) return 'message';
  if (value.includes('translations') || value.includes('translation')) return 'translation';
  if (value.includes('audit-logs') || value.includes('auditlog')) return 'audit';
  if (value.includes('categories') || value.includes('category')) return 'category';
  if (value.includes('products') || value.includes('product')) return 'product';
  if (value.includes('news') || value.includes('article')) return 'news';
  if (value.includes('pdfs') || value.includes('pdf')) return 'pdf';
  if (value.includes('users') || value.includes('adminuser')) return 'user';
  if (value.includes('auth')) return 'auth';

  return 'unknown';
}

function formatIp(copy: Copy, value?: string | null): string {
  if (!value) return '-';
  if (value === '::1' || value === '127.0.0.1' || value === '[::1]') {
    return copy.localDevice;
  }
  return value;
}

function shortValue(value?: string | null): string {
  if (!value) return '-';
  if (value.length <= 16) return value;
  return `${value.slice(0, 8)}...${value.slice(-4)}`;
}
