import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../shared/services/auth/auth.service';
import { LanguageService } from '../../../shared/services/language/language.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';

@Component({ selector: 'app-admin-login', standalone: true, imports: [CommonModule, FormsModule, TranslatePipe], templateUrl: './admin-login.component.html', changeDetection: ChangeDetectionStrategy.Eager,
 styleUrl: './admin-login.component.css' })
export class AdminLoginComponent {
  username = '';
  password = '';
  newPassword = '';
  confirmPassword = '';
  errorMessage = '';
  isLoading = false;
  changeRequired = false;
  showPassword = false;
  showNewPassword = false;
  showConfirmPassword = false;
  private changeToken = '';

  constructor(private authService: AuthService, private router: Router, public languageService: LanguageService) {}
  text(ar: string, en: string): string { return this.languageService.language === 'ar' ? ar : en; }
  onSubmit(): void {
    if (this.isLoading) return;
    this.errorMessage = '';
    if (this.changeRequired) {
      if (this.newPassword.length < 12 || this.newPassword.length > 128 || this.newPassword !== this.confirmPassword || this.newPassword === this.password) {
        this.errorMessage = this.text('كلمة المرور الجديدة يجب أن تكون مختلفة، من 12 إلى 128 حرفًا، ومتطابقة مع التأكيد.', 'The new password must be different, contain 12 to 128 characters, and match the confirmation.');
        return;
      }
      this.isLoading = true;
      this.authService.changeInitialPassword(this.changeToken, this.password, this.newPassword).subscribe({
        next: () => { this.isLoading = false; this.password = this.newPassword = this.confirmPassword = this.changeToken = ''; this.router.navigate(['/admin']); },
        error: () => { this.isLoading = false; this.errorMessage = this.text('تعذر تغيير كلمة المرور. حاول تسجيل الدخول مجددًا.', 'Could not change the password. Please sign in again.'); },
      });
      return;
    }
    if (!this.username.trim() || !this.password) { this.errorMessage = this.text('أدخل اسم المستخدم وكلمة المرور.', 'Enter your username and password.'); return; }
    this.isLoading = true;
    this.authService.login(this.username, this.password).subscribe({
      next: result => {
        this.isLoading = false;
        if (result.requiresPasswordChange) { this.changeToken = result.accessToken; this.changeRequired = true; }
        else { this.password = ''; this.router.navigate(['/admin']); }
      },
      error: err => {
        this.isLoading = false;
        this.errorMessage = err.status === 0
          ? this.text('تعذر الاتصال بالخادم. تأكد من تشغيل الباك إند وحاول مرة أخرى.', 'Could not reach the server. Check that the backend is running and try again.')
          : err.status === 429
            ? this.text('محاولات كثيرة، حاول لاحقًا.', 'Too many attempts. Try again later.')
            : err.status === 401
              ? this.text('اسم المستخدم أو كلمة المرور غير صحيحين.', 'Incorrect username or password.')
              : this.text('حدث خطأ في الخادم. حاول مرة أخرى.', 'A server error occurred. Try again.');
      },
    });
  }
  goToPortfolio(): void { this.router.navigate(['/']); }
}
