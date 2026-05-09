import { Component, HostListener, OnInit } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { NavbarComponent } from './Feature/navbar/navbar.component';
import { FooterComponent } from './Feature/footer/footer.component';
import { CommonModule } from '@angular/common';
import { filter } from 'rxjs';
import { LiveEditorService } from './shared/services/live-editor/live-editor.service';
import { ThemeService } from './shared/services/theme/theme.service';
import { LanguageService } from './shared/services/language/language.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, FooterComponent, CommonModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent implements OnInit {
  title = 'zytonaa-portfolio';
  showBackToTop = false;
  showSocialMenu = false;

  constructor(
    private router: Router,
    private liveEditorService: LiveEditorService,
    private themeService: ThemeService,
    private languageService: LanguageService
  ) {}

  ngOnInit(): void {
    this.applyLiveEditsSoon();
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => this.applyLiveEditsSoon());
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

  private applyLiveEditsSoon(): void {
    [0, 100, 400, 900].forEach((delay) => {
      setTimeout(() => this.liveEditorService.applyToDocument(), delay);
    });
  }
}
