import { Location } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { Subject, filter, takeUntil } from 'rxjs';

import { TranslatePipe } from '../../../../shared/pipes/translate.pipe';
import { AuthUser } from '../../../../shared/models/auth/auth.models';
import { AuthService } from '../../../../shared/services/auth/auth.service';
import { LanguageService } from '../../../../shared/services/language/language.service';
import { ThemeService } from '../../../../shared/services/theme/theme.service';

@Component({
  selector: 'app-admin-topbar',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './admin-topbar.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './admin-topbar.component.css',
})
export class AdminTopbarComponent implements OnInit, OnDestroy {
  @Input() isDrawerMode = false;
  @Input() isSidebarOpen = false;
  @Output() menuClick = new EventEmitter<void>();

  @ViewChild('accountMenuContainer')
  accountMenuContainer?: ElementRef<HTMLElement>;

  @ViewChild('accountTrigger')
  accountTrigger?: ElementRef<HTMLButtonElement>;

  titleKey = 'adminSiteManagement';
  groupKey = 'adminNavDashboard';
  isUserMenuOpen = false;
  readonly siteUrl: string;

  private readonly destroy$ = new Subject<void>();

  constructor(
    private activatedRoute: ActivatedRoute,
    private authService: AuthService,
    public languageService: LanguageService,
    public themeService: ThemeService,
    private router: Router,
    location: Location,
  ) {
    this.siteUrl = location.prepareExternalUrl('/');
  }

  ngOnInit(): void {
    this.updateRouteData();
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntil(this.destroy$),
      )
      .subscribe(() => {
        this.updateRouteData();
        this.isUserMenuOpen = false;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.isUserMenuOpen) return;
    const target = event.target as Node | null;
    if (
      target &&
      this.accountMenuContainer?.nativeElement.contains(target)
    ) {
      return;
    }
    this.isUserMenuOpen = false;
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (!this.isUserMenuOpen) return;
    this.isUserMenuOpen = false;
    this.accountTrigger?.nativeElement.focus();
  }

  get currentUser(): AuthUser | null {
    return this.authService.getStoredUser();
  }

  get userInitials(): string {
    const source =
      this.currentUser?.displayName?.trim() ||
      this.currentUser?.email?.trim() ||
      'A';
    const parts = source.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return source.slice(0, 2).toUpperCase();
  }

  toggleUserMenu(): void {
    this.isUserMenuOpen = !this.isUserMenuOpen;
  }

  closeUserMenu(): void {
    this.isUserMenuOpen = false;
  }

  toggleTheme(): void {
    this.themeService.toggle();
  }

  toggleLanguage(): void {
    this.languageService.toggle();
  }

  logout(): void {
    this.isUserMenuOpen = false;
    this.authService.logout();
  }

  private updateRouteData(): void {
    let route = this.activatedRoute;
    while (route.firstChild) {
      route = route.firstChild;
    }

    const data = route.snapshot.data;
    this.titleKey = data['adminTitleKey'] || 'adminSiteManagement';
    this.groupKey = data['adminGroupKey'] || 'adminNavDashboard';
  }
}
