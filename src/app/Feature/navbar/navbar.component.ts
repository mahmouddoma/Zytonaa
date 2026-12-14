import { Component, HostListener, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { ThemeService } from '../../shared/services/theme/theme.service';
import { LanguageService } from '../../shared/services/language/language.service';
import { MainInfoPublicDto } from '../../shared/models/admin/admin.models';
import { MainInfoService } from '../../shared/services/main-info/main-info.service';
import {
  PublicSectionId,
  SectionNavigationService,
} from '../../shared/services/navigation/section-navigation.service';
import {
  DEFAULT_LOGO_PATH,
  buildWhatsappUrl,
} from '../../shared/utils/main-info.helper';
import { logWarning } from '../../shared/utils/logger';

interface NavSectionItem {
  id: PublicSectionId;
  labelKey: string;
  route: string;
}

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './navbar.component.css',
})
export class NavbarComponent implements OnInit, OnDestroy {
  readonly navItems: readonly NavSectionItem[] = [
    { id: 'home', labelKey: 'home', route: '/' },
    { id: 'about', labelKey: 'about', route: '/about' },
    { id: 'products', labelKey: 'products', route: '/products' },
    { id: 'news', labelKey: 'news', route: '/news' },
    { id: 'contact', labelKey: 'contact', route: '/contact' },
  ];

  info: MainInfoPublicDto | null = null;
  logoLoadFailed = false;
  isScrolled = false;
  activeSection: PublicSectionId = 'home';
  private readonly destroy$ = new Subject<void>();
  private readonly mainInfoRefresh$ = new Subject<void>();

  constructor(
    private mainInfoService: MainInfoService,
    private sectionNav: SectionNavigationService,
    private router: Router,
    public themeService: ThemeService,
    public languageService: LanguageService
  ) {}

  ngOnInit(): void {
    this.updateScrolledState();

    this.languageService.languageChanges$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.loadMainInfo());

    this.sectionNav.activeSection$
      .pipe(takeUntil(this.destroy$))
      .subscribe((section) => {
        this.activeSection = section;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    this.updateScrolledState();
  }

  @HostListener('window:resize')
  onWindowResize(): void {
    this.updateScrolledState();
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    this.closeMenu();
  }

  private updateScrolledState(): void {
    if (typeof window === 'undefined') return;
    this.isScrolled = window.scrollY >= window.innerHeight * 0.15;
  }

  private loadMainInfo(): void {
    this.mainInfoRefresh$.next();
    this.info = null;
    this.mainInfoService
      .getPublicInfo(this.languageService.language)
      .pipe(takeUntil(this.mainInfoRefresh$), takeUntil(this.destroy$))
      .subscribe({
        next: (info) => {
          this.info = info;
          this.logoLoadFailed = false;
        },
        error: (err) => logWarning('Could not load navbar main info.', err),
      });
  }

  get logoUrl(): string {
    if (this.logoLoadFailed) return DEFAULT_LOGO_PATH;
    return this.info?.logoUrl || DEFAULT_LOGO_PATH;
  }

  get companyName(): string {
    return this.info?.companyName || (this.languageService.language === 'ar' ? 'زيتونة' : 'Zytonaa');
  }

  get whatsappUrl(): string {
    return buildWhatsappUrl(this.info?.whatsAppPhone);
  }

  t(key: string): string {
    return this.languageService.t(key);
  }

  navigateToSection(event: Event, sectionId: PublicSectionId, route: string): void {
    event.preventDefault();
    this.closeMenu();

    if (this.router.url.startsWith('/admin')) {
      this.router.navigate([route]);
      return;
    }

    this.sectionNav.scrollToSection(sectionId);
  }

  toggleLanguage(): void {
    this.languageService.toggle();
  }

  toggleTheme(): void {
    this.themeService.toggle();
  }

  closeMenu(): void {
    if (typeof document === 'undefined') return;

    const menu = document.getElementById('navZy');
    const toggler = document.querySelector<HTMLButtonElement>('[data-bs-target="#navZy"]');

    menu?.classList.remove('show', 'collapsing');
    menu?.removeAttribute('style');
    toggler?.setAttribute('aria-expanded', 'false');
    toggler?.classList.add('collapsed');
  }

  useFallbackLogo(): void {
    this.logoLoadFailed = true;
  }
}
