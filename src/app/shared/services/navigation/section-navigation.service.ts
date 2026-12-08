import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type PublicSectionId = 'home' | 'about' | 'products' | 'news' | 'contact';

export const PUBLIC_SECTION_ORDER: readonly PublicSectionId[] = [
  'home',
  'about',
  'products',
  'news',
  'contact',
];

@Injectable({ providedIn: 'root' })
export class SectionNavigationService {
  private readonly activeSectionSubject = new BehaviorSubject<PublicSectionId>('home');
  readonly activeSection$ = this.activeSectionSubject.asObservable();

  get activeSection(): PublicSectionId {
    return this.activeSectionSubject.value;
  }

  setActiveSection(section: PublicSectionId): void {
    if (this.activeSectionSubject.value !== section) {
      this.activeSectionSubject.next(section);
    }
  }

  /** Resolves a route path like '/products' to a section id. */
  sectionFromPath(path: string): PublicSectionId {
    const normalized = (path || '/').split('?')[0].split('#')[0].replace(/^\/+/, '');
    if (
      normalized === 'about' ||
      normalized === 'products' ||
      normalized === 'news' ||
      normalized === 'contact'
    ) {
      return normalized;
    }
    return 'home';
  }

  /** Smoothly scrolls to a section element by id while respecting reduced-motion preferences. */
  scrollToSection(sectionId: PublicSectionId, instant = false): void {
    this.setActiveSection(sectionId);
    if (typeof document === 'undefined' || typeof window === 'undefined') return;

    const prefersReducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const behavior: ScrollBehavior = instant || prefersReducedMotion ? 'auto' : 'smooth';

    if (sectionId === 'home') {
      window.scrollTo({ top: 0, behavior });
      return;
    }

    const element = document.getElementById(sectionId);
    if (!element) return;

    element.scrollIntoView({ behavior, block: 'start' });
  }
}
