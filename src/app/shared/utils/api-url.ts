import { environment } from '../../../environments/environment';

export function backendOrigin(): string {
  return environment.apiUrl.replace(/\/api\/?$/i, '');
}

export function toBackendAssetUrl(value?: string | null): string {
  if (!value) return '';

  if (
    value.startsWith('http://') ||
    value.startsWith('https://') ||
    value.startsWith('data:') ||
    value.startsWith('assets/')
  ) {
    return value;
  }

  if (value.startsWith('/uploads')) {
    return `${backendOrigin()}${value}`;
  }

  return value;
}
