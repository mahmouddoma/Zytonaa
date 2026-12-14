import { AfterViewInit, Component, HostListener, OnDestroy, ChangeDetectionStrategy } from '@angular/core';

import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { Subject, filter, retry, takeUntil } from 'rxjs';

import { FooterComponent } from '../../Feature/footer/footer.component';
import { NavbarComponent } from '../../Feature/navbar/navbar.component';
import { MainInfoPublicDto } from '../../shared/models/admin/admin.models';
import { LiveEditorService } from '../../shared/services/live-editor/live-editor.service';
import { LanguageService } from '../../shared/services/language/language.service';
import { MainInfoService } from '../../shared/services/main-info/main-info.service';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { logWarning } from '../../shared/utils/logger';

@Component({
  selector: 'app-public-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    NavbarComponent,
    FooterComponent,
    TranslatePipe
],
  templateUrl: './public-layout.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './public-layout.component.css',
})
export class PublicLayoutComponent implements AfterViewInit, OnDestroy {
  showBackToTop = false;
  showSocialMenu = false;
  scrollProgress = 0;
  info: MainInfoPublicDto | null = null;
  private liveEditTimers: number[] = [];
  private readonly destroy$ = new Subject<void>();
  private readonly liveEditRefresh$ = new Subject<void>();
  private readonly mainInfoRefresh$ = new Subject<void>();
  private viewReady = false;
  private liveEditKey: string | null = null;

  constructor(
    private languageService: LanguageService,
    private mainInfoService: MainInfoService,
    private liveEditorService: LiveEditorService,
    private router: Router,
  ) {
    this.languageService.languageChanges$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.loadMainInfo();
        if (this.viewReady) this.scheduleLiveEdits(window.location.pathname);
      });

    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntil(this.destroy$),
      )
      .subscribe((event) => {
        if (this.viewReady) this.scheduleLiveEdits(this.extractPath(event.urlAfterRedirects));
      });
  }

  ngAfterViewInit(): void {
    this.viewReady = true;
    this.scheduleLiveEdits(window.location.pathname);
    this.updateScrollState();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.mainInfoRefresh$.next();
    this.mainInfoRefresh$.complete();
    this.liveEditRefresh$.next();
    this.liveEditRefresh$.complete();
    this.clearLiveEditTimers();
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    this.updateScrollState();
  }

  private updateScrollState(): void {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const scrollY = window.scrollY;
    this.showBackToTop = scrollY > window.innerHeight * 0.65;

    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    this.scrollProgress = Math.min(100, Math.max(0, (scrollY / maxScroll) * 100));
  }

  scrollToTop(): void {
    if (typeof window === 'undefined') return;
    const prefersReducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  }

  skipToMain(event: Event): void {
    event.preventDefault();
    const main = document.getElementById('main-content');
    main?.focus();
    main?.scrollIntoView({ behavior: 'auto' });
  }

  toggleSocialMenu(): void {
    this.showSocialMenu = !this.showSocialMenu;
  }

  @HostListener('document:keydown.escape')
  closeSocialMenu(): void {
    this.showSocialMenu = false;
  }

  private scheduleLiveEdits(route: string): void {
    if (route.startsWith('/admin')) return;
    const key = `${this.languageService.language}:${route}`;
    if (this.liveEditKey === key) return;
    this.liveEditKey = key;

    this.clearLiveEditTimers();
    this.liveEditRefresh$.next();
    // Coalesce constructor, view-init and NavigationEnd within the same turn.
    this.liveEditTimers.push(window.setTimeout(() => this.loadLiveEdits(), 0));
  }

  private loadLiveEdits(): void {
    const routes = ['/', '/about', '/products', '/news', '/contact'];
    for (const routeToApply of routes) {
      this.liveEditorService.getPublicByRoute(routeToApply)
        .pipe(retry({ count: 2, delay: 250 }), takeUntil(this.liveEditRefresh$), takeUntil(this.destroy$))
        .subscribe({
          next: (edits) => {
            this.liveEditorService.applyRecords(edits, document, routeToApply);
            for (const delay of [250, 1000]) {
              this.liveEditTimers.push(window.setTimeout(() => {
                this.liveEditorService.applyRecords(edits, document, routeToApply);
              }, delay));
            }
          },
          error: (err) => logWarning('Could not apply live edits.', err),
        });
    }
  }

  private loadMainInfo(): void {
    this.mainInfoRefresh$.next();
    this.info = null;
    this.mainInfoService
      .getPublicInfo(this.languageService.language)
      .pipe(takeUntil(this.mainInfoRefresh$), takeUntil(this.destroy$))
      .subscribe({
        next: (info) => (this.info = info),
        error: (err) => logWarning('Could not load floating social links.', err),
      });
  }

  private extractPath(url: string): string {
    return (url || '/').split('?')[0].split('#')[0] || '/';
  }

  private clearLiveEditTimers(): void {
    for (const timer of this.liveEditTimers) {
      window.clearTimeout(timer);
    }
    this.liveEditTimers = [];
  }
}
