
import { Component, EventEmitter, OnDestroy, OnInit, Output, ChangeDetectionStrategy } from '@angular/core';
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
  @Output() menuClick = new EventEmitter<void>();

  titleKey = 'adminSiteManagement';
  groupKey = 'adminNavDashboard';
  private readonly destroy$ = new Subject<void>();

  constructor(
    private activatedRoute: ActivatedRoute,
    private authService: AuthService,
    public languageService: LanguageService,
    public themeService: ThemeService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.updateRouteData();
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntil(this.destroy$),
      )
      .subscribe(() => this.updateRouteData());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get currentUser(): AuthUser | null {
    return this.authService.getStoredUser();
  }

  toggleTheme(): void {
    this.themeService.toggle();
  }

  toggleLanguage(): void {
    this.languageService.toggle();
  }

  viewSite(): void {
    this.router.navigate(['/']);
  }

  logout(): void {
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
