import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LanguageService } from './shared/services/language/language.service';
import { AuthService } from './shared/services/auth/auth.service';
import { ThemeService } from './shared/services/theme/theme.service';
import { ToastService } from './shared/services/toast/toast.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './app.component.html',
})
export class AppComponent {
  title = 'zytonaa-portfolio';

  constructor(
    public auth: AuthService,
    public language: LanguageService,
    public toast: ToastService,
    private themeService: ThemeService,
    private languageService: LanguageService,
  ) {}
}
