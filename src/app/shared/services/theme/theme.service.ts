import { Injectable } from '@angular/core';

export type ThemeMode = 'dark' | 'light';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly STORAGE_KEY = 'zytonaa_theme';
  mode: ThemeMode = 'dark';

  constructor() {
    const saved = this.readSavedMode();
    this.setMode(saved);
  }

  toggle(): void {
    this.setMode(this.mode === 'dark' ? 'light' : 'dark');
  }

  setMode(mode: ThemeMode): void {
    this.mode = mode;

    if (typeof document !== 'undefined') {
      document.body.classList.toggle('theme-light', mode === 'light');
      document.body.classList.toggle('theme-dark', mode === 'dark');
    }

    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(this.STORAGE_KEY, mode);
    }
  }

  private readSavedMode(): ThemeMode {
    if (typeof window === 'undefined' || !window.localStorage) return 'dark';
    return localStorage.getItem(this.STORAGE_KEY) === 'light' ? 'light' : 'dark';
  }
}
