import { AfterViewInit, Component, HostListener, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { Subject, filter, takeUntil } from 'rxjs';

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
    CommonModule,
    RouterOutlet,
    NavbarComponent,
    FooterComponent,
    TranslatePipe,
  ],
  templateUrl: './public-layout.component.html',
  styleUrl: './public-layout.component.css',
})
export class PublicLayoutComponent implements AfterViewInit, OnDestroy {
  showBackToTop = false;
  showSocialMenu = false;
  scrollProgress = 0;
  info: MainInfoPublicDto | null = null;
  private liveEditTimers: number[] = [];
  private readonly destroy$ = new Subject<void>();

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
        this.scheduleLiveEdits(window.location.pathname);
      });

    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntil(this.destroy$),
      )
      .subscribe((event) => {
        this.scheduleLiveEdits(this.extractPath(event.urlAfterRedirects));
      });
  }

  ngAfterViewInit(): void {
    this.scheduleLiveEdits(window.location.pathname);
    this.updateScrollState();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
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

    this.clearLiveEditTimers();
    const routes = ['/', '/about', '/products', '/news', '/contact'];
    for (const delay of [0, 250, 1000]) {
      const timer = window.setTimeout(() => {
        for (const routeToApply of routes) {
          this.liveEditorService.applyToDocument(document, routeToApply);
        }
      }, delay);
      this.liveEditTimers.push(timer);
    }
  }

  private loadMainInfo(): void {
    this.mainInfoService
      .getPublicInfo(this.languageService.language)
      .pipe(takeUntil(this.destroy$))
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
