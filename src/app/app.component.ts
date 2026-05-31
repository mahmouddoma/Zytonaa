import { AfterViewInit, Component, HostListener, OnDestroy } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { NavbarComponent } from './Feature/navbar/navbar.component';
import { FooterComponent } from './Feature/footer/footer.component';
import { CommonModule } from '@angular/common';
import { ThemeService } from './shared/services/theme/theme.service';
import { LanguageService } from './shared/services/language/language.service';
import { MainInfoPublicDto } from './shared/models/admin/admin.models';
import { MainInfoService } from './shared/services/main-info/main-info.service';
import { TranslatePipe } from './shared/pipes/translate.pipe';
import { LiveEditorService } from './shared/services/live-editor/live-editor.service';
import { filter } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, FooterComponent, CommonModule, TranslatePipe],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent implements AfterViewInit, OnDestroy {
  title = 'zytonaa-portfolio';
  showBackToTop = false;
  showSocialMenu = false;
  info: MainInfoPublicDto | null = null;
  private liveEditTimers: number[] = [];

  constructor(
    private themeService: ThemeService,
    private languageService: LanguageService,
    private mainInfoService: MainInfoService,
    private liveEditorService: LiveEditorService,
    private router: Router
  ) {
    this.mainInfoService.getPublicInfo(this.languageService.language).subscribe({
      next: (info) => (this.info = info),
      error: (err) => console.warn('Could not load floating social links.', err),
    });

    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        this.scheduleLiveEdits(this.extractPath(event.urlAfterRedirects));
      });
  }

  ngAfterViewInit(): void {
    this.scheduleLiveEdits(window.location.pathname);
  }

  ngOnDestroy(): void {
    this.clearLiveEditTimers();
  }

  @HostListener('window:scroll', [])
  onWindowScroll() {
    this.showBackToTop = window.scrollY > window.innerHeight;
  }

  scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  toggleSocialMenu() {
    this.showSocialMenu = !this.showSocialMenu;
  }

  private scheduleLiveEdits(route: string): void {
    if (route.startsWith('/admin')) return;

    this.clearLiveEditTimers();
    const routes = route === '/' ? [route] : [route, '/'];
    for (const delay of [0, 250, 1000]) {
      const timer = window.setTimeout(() => {
        for (const routeToApply of routes) {
          this.liveEditorService.applyToDocument(document, routeToApply);
        }
      }, delay);
      this.liveEditTimers.push(timer);
    }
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
