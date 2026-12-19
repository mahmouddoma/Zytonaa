import { environment } from '../../../environments/environment';

export function backendOrigin(): string {
  return environment.apiUrl.replace(/\/api\/?$/i, '');
}

export function toBackendAssetUrl(value?: string | null): string {
  if (!value) return '';

  const path = value.trim();
  if (!path) return '';

  // Legacy demo data points to a seed file that the API does not ship.
  if (path === '/uploads/seed/logo.jpg' || path === 'uploads/seed/logo.jpg') {
    return 'assets/images/logo.jpg';
  }

  if (
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('data:') ||
    path.startsWith('assets/')
  ) {
    return path;
  }

  if (path.startsWith('/uploads') || path.startsWith('uploads/')) {
    return `${backendOrigin()}/${path.replace(/^\/+/, '')}`;
  }

  return path;
}

export function isAllowedMapEmbedUrl(value?: string | null): boolean {
  const url = parseUrl(value);
  if (!url || url.protocol !== 'https:') return false;

  const host = url.hostname.toLowerCase();
  const path = url.pathname.toLowerCase();
  const isGoogleMapsHost = host === 'maps.google.com' || host === 'www.google.com';
  const isMapsPath = path.startsWith('/maps');
  const isEmbedUrl = path.includes('/embed') || url.searchParams.get('output') === 'embed';

  return isGoogleMapsHost && isMapsPath && isEmbedUrl;
}

export function isAllowedPdfResourceUrl(value?: string | null): boolean {
  const url = parseUrl(value);
  if (!url) return false;

  const path = url.pathname.toLowerCase();
  if (!path.endsWith('.pdf')) return false;

  const backend = parseAbsoluteUrl(backendOrigin());
  const browser = browserOrigin();
  const isLocalAsset = url.origin === browser && path.startsWith('/assets/');
  const isBackendUpload = !!backend && url.origin === backend.origin && path.startsWith('/uploads/');

  return isLocalAsset || isBackendUpload;
}

function parseUrl(value?: string | null): URL | null {
  const path = value?.trim();
  if (!path) return null;

  try {
    const url = new URL(path, browserOrigin());
    return ['http:', 'https:'].includes(url.protocol) ? url : null;
  } catch {
    return null;
  }
}

function parseAbsoluteUrl(value: string): URL | null {
  try {
    return new URL(value);
  } catch {
    return null;
  }
}

function browserOrigin(): string {
  return typeof window !== 'undefined' ? window.location.origin : backendOrigin();
}
