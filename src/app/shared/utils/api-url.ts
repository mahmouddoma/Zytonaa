import { environment } from '../../../environments/environment';

export function backendOrigin(): string {
  return environment.apiUrl.replace(/\/api\/?$/i, '');
}

export function toBackendAssetUrl(value?: string | null): string {
  if (!value) return '';

  const path = value.trim();
  if (!path) return '';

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
