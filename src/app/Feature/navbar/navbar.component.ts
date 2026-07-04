import { Component, OnDestroy, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { ContentService } from '../../shared/services/content/content.service';
import { ThemeService } from '../../shared/services/theme/theme.service';
import { LanguageService } from '../../shared/services/language/language.service';
import { MainInfoPublicDto } from '../../shared/models/admin/admin.models';
import { MainInfoService } from '../../shared/services/main-info/main-info.service';
import { logWarning } from '../../shared/utils/logger';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
})
export class NavbarComponent implements OnInit, OnDestroy {
  private readonly fallbackLogoUrl = 'assets/images/profilePic.png';

  brand: { name: string; logo: string } | null = null;
  links: Array<{ label: string; route: string; exact?: boolean }> = [];
  cta: { text: string; url: string } | null = null;
  info: MainInfoPublicDto | null = null;
  logoLoadFailed = false;
  private readonly destroy$ = new Subject<void>();

  constructor(
    private content: ContentService,
    private mainInfoService: MainInfoService,
    public themeService: ThemeService,
    public languageService: LanguageService
  ) {
    window.addEventListener('scroll', () => {
      const nav = document.querySelector('.custom-navbar');
      if (window.scrollY > 20) {
        nav?.classList.add('scrolled');
      } else {
        nav?.classList.remove('scrolled');
      }
    });
  }

  ngOnInit(): void {
    this.content
      .getSection<any>('navbar')
      .pipe(takeUntil(this.destroy$))
      .subscribe((nv) => {
        this.brand = nv.brand;
        this.links = nv.links ?? [];
        this.cta = nv.cta ?? null;
      });

    this.languageService.languageChanges$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.loadMainInfo());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadMainInfo(): void {
    this.mainInfoService
      .getPublicInfo(this.languageService.language)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (info) => {
          this.info = info;
          this.logoLoadFailed = false;
        },
        error: (err) => logWarning('Could not load navbar main info.', err),
      });
  }

  get logoUrl(): string {
    if (this.logoLoadFailed) return this.fallbackLogoUrl;
    return this.info?.logoUrl || this.brand?.logo || this.fallbackLogoUrl;
  }

  get companyName(): string {
    return this.info?.companyName || this.brand?.name || 'Zytonaa';
  }

  get whatsappUrl(): string {
    const raw = this.info?.whatsAppPhone || this.cta?.url || '';
    if (raw.startsWith('http')) return raw;

    const phone = raw.replace(/[^\d]/g, '') || '201066670226';
    return `https://wa.me/${phone}`;
  }

  t(key: string): string {
    return this.languageService.t(key);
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
