import { Component, HostListener } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './Feature/navbar/navbar.component';
import { FooterComponent } from './Feature/footer/footer.component';
import { CommonModule } from '@angular/common';
import { ThemeService } from './shared/services/theme/theme.service';
import { LanguageService } from './shared/services/language/language.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, FooterComponent, CommonModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  title = 'zytonaa-portfolio';
  showBackToTop = false;
  showSocialMenu = false;

  constructor(
    private themeService: ThemeService,
    private languageService: LanguageService
  ) {}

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
}
