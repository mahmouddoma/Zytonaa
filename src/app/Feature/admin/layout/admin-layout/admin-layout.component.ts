import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Subject, filter, takeUntil } from 'rxjs';

import { AdminSidebarComponent } from '../admin-sidebar/admin-sidebar.component';
import { AdminTopbarComponent } from '../admin-topbar/admin-topbar.component';
import { TranslatePipe } from '../../../../shared/pipes/translate.pipe';
import { AdminDashboardService } from '../../../../shared/services/dashboard/admin-dashboard.service';
import { AuthService } from '../../../../shared/services/auth/auth.service';
import { AdminNavItem } from '../admin-nav.config';

const DRAWER_MEDIA_QUERY = '(max-width: 1199.98px)';

const MOBILE_BOTTOM_NAV: AdminNavItem[] = [
  { labelKey: 'adminOverview', icon: 'bi-speedometer2', route: '/admin/overview', permission: 'dashboard:read', exact: true },
  { labelKey: 'adminProducts', icon: 'bi-box-seam', route: '/admin/products', permission: 'content:write' },
  { labelKey: 'adminMessages', icon: 'bi-chat-left-text', route: '/admin/contact-messages', permission: 'messages:manage' },
  { labelKey: 'adminNews', icon: 'bi-newspaper', route: '/admin/news', permission: 'content:write' },
];

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    AdminSidebarComponent,
    AdminTopbarComponent,
    TranslatePipe,
  ],
  templateUrl: './admin-layout.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './admin-layout.component.css',
})
export class AdminLayoutComponent implements OnInit, OnDestroy {
  isDrawerMode = false;
  isSidebarOpen = true;
  isSidebarCollapsed = false;
  newMessagesCount: number | null = null;

  private readonly destroy$ = new Subject<void>();
  private mediaQueryList: MediaQueryList | null = null;
  private readonly onMediaChange = (event: MediaQueryListEvent): void => {
    this.applyViewportMode(event.matches);
  };

  constructor(
    private router: Router,
    private dashboardService: AdminDashboardService,
    private authService: AuthService,
  ) {}

  ngOnInit(): void {
    this.setupViewportListener();

    this.dashboardService.newMessagesCount$
      .pipe(takeUntil(this.destroy$))
      .subscribe((count) => {
        this.newMessagesCount = count;
      });

    this.loadUnreadBadgeIfNeeded();

    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntil(this.destroy$),
      )
      .subscribe(() => {
        if (this.isDrawerMode && this.isSidebarOpen) {
          this.closeSidebar();
        }
      });
  }

  ngOnDestroy(): void {
    this.mediaQueryList?.removeEventListener('change', this.onMediaChange);
    this.destroy$.next();
    this.destroy$.complete();
    this.setBodyScrollLock(false);
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.isDrawerMode && this.isSidebarOpen) {
      this.closeSidebar();
    }
  }

  get mobileNavItems(): AdminNavItem[] {
    return MOBILE_BOTTOM_NAV.filter(
      (item) => !item.permission || this.authService.hasPermission(item.permission),
    );
  }

  formatBadgeCount(count: number): string {
    return count > 99 ? '99+' : String(count);
  }

  toggleSidebar(): void {
    if (this.isDrawerMode) {
      this.isSidebarOpen = !this.isSidebarOpen;
      this.syncBodyLock();
      return;
    }

    this.isSidebarCollapsed = !this.isSidebarCollapsed;
  }

  closeSidebar(): void {
    if (!this.isDrawerMode || !this.isSidebarOpen) return;
    this.isSidebarOpen = false;
    this.syncBodyLock();
  }

  private setupViewportListener(): void {
    if (typeof window === 'undefined') return;

    if (typeof window.matchMedia === 'function') {
      this.mediaQueryList = window.matchMedia(DRAWER_MEDIA_QUERY);
      this.applyViewportMode(this.mediaQueryList.matches, true);
      this.mediaQueryList.addEventListener('change', this.onMediaChange);
      return;
    }

    this.applyViewportMode(window.innerWidth < 1200, true);
  }

  private applyViewportMode(isDrawer: boolean, initial = false): void {
    const modeChanged = this.isDrawerMode !== isDrawer;
    this.isDrawerMode = isDrawer;

    if (isDrawer) {
      if (initial || modeChanged) {
        this.isSidebarOpen = false;
      }
      this.isSidebarCollapsed = false;
    } else if (initial || modeChanged) {
      this.isSidebarOpen = true;
    }

    this.syncBodyLock();
  }

  private loadUnreadBadgeIfNeeded(): void {
    if (
      this.dashboardService.currentNewMessagesCount !== null ||
      !this.authService.hasPermission('dashboard:read') ||
      !this.authService.hasPermission('messages:manage')
    ) {
      return;
    }

    // Overview page already fetches this endpoint on mount.
    if (this.router.url.startsWith('/admin/overview')) {
      return;
    }

    this.dashboardService
      .getOverview()
      .pipe(takeUntil(this.destroy$))
      .subscribe({ error: () => {} });
  }

  private syncBodyLock(): void {
    this.setBodyScrollLock(this.isDrawerMode && this.isSidebarOpen);
  }

  private setBodyScrollLock(locked: boolean): void {
    if (typeof document === 'undefined') return;
    document.body.style.overflow = locked ? 'hidden' : '';
  }
}
