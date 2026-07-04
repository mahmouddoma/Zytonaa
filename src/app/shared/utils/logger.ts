import { environment } from '../../../environments/environment';

export function logError(message: string, error?: unknown): void {
  if (!environment.production) {
    console.error(message, error);
  }
}

export function logWarning(message: string, error?: unknown): void {
  if (!environment.production) {
    console.warn(message, error);
  }
}
