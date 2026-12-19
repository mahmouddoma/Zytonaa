import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../shared/services/auth/auth.service';
import { LanguageService } from '../../../shared/services/language/language.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { ToastService } from '../../../shared/services/toast/toast.service';

@Component({ selector: 'app-admin-login', standalone: true, imports: [CommonModule, FormsModule, TranslatePipe], templateUrl: './admin-login.component.html', changeDetection: ChangeDetectionStrategy.Eager,
 styleUrl: './admin-login.component.css' })
export class AdminLoginComponent {
  username = '';
  password = '';
  newPassword = '';
  confirmPassword = '';
  errorMessage = '';
  serverError = false;
  isLoading = false;
  changeRequired = false;
  recoveryMode: 'none' | 'request' | 'verify' = 'none';
  recoveryEmail = '';
  recoveryCode = '';
  recoveryNotice = '';
  showPassword = false;
  showNewPassword = false;
  showConfirmPassword = false;
  private changeToken = '';

  constructor(private authService: AuthService, private router: Router, public languageService: LanguageService, private toast: ToastService) {}
  text(ar: string, en: string): string { return this.languageService.language === 'ar' ? ar : en; }
  startRecovery(): void { this.recoveryMode = 'request'; this.errorMessage = this.recoveryNotice = ''; this.password = ''; }
  cancelRecovery(): void { this.recoveryMode = 'none'; this.recoveryCode = this.newPassword = this.confirmPassword = this.errorMessage = ''; }
  submitRecovery(): void {
    if (this.isLoading) return;
    this.errorMessage = '';
    if (!this.recoveryEmail.trim()) { this.errorMessage = this.text('أدخل البريد الإلكتروني.', 'Enter your email.'); return; }
    if (this.recoveryMode === 'request') {
      this.isLoading = true;
      this.authService.requestPasswordRecovery(this.recoveryEmail).subscribe({
        next: () => { this.isLoading = false; this.recoveryMode = 'verify'; this.recoveryNotice = this.text('إذا كان البريد مؤهلاً للاستعادة فسيصلك رمز خلال دقائق.', 'If this email is eligible for recovery, a code will be sent.'); },
        error: () => { this.isLoading = false; this.errorMessage = this.text('تعذر إرسال الطلب. حاول لاحقًا.', 'Could not send the request. Try again later.'); },
      });
      return;
    }
    if (!/^\d{6}$/.test(this.recoveryCode.trim()) || this.newPassword.length < 12 || this.newPassword.length > 128 || this.newPassword !== this.confirmPassword) {
      this.errorMessage = this.text('أدخل رمزًا من 6 أرقام وكلمة مرور متطابقة من 12 إلى 128 حرفًا.', 'Enter a 6-digit code and matching password of 12 to 128 characters.'); return;
    }
    this.isLoading = true;
    this.authService.recoverPassword(this.recoveryEmail, this.recoveryCode, this.newPassword).subscribe({
      next: () => { this.isLoading = false; this.cancelRecovery(); this.recoveryNotice = this.text('تم تغيير كلمة المرور. سجّل الدخول من جديد.', 'Password changed. Please sign in again.'); },
      error: err => { this.isLoading = false; this.errorMessage = err.status === 429 ? this.text('محاولات كثيرة، حاول لاحقًا.', 'Too many attempts. Try again later.') : this.text('تعذر تغيير كلمة المرور. تحقق من الرمز وصلاحيته وحاول مجددًا.', 'Could not change the password. Check the code and try again.'); },
    });
  }
  onSubmit(): void {
    if (this.isLoading) return;
    this.errorMessage = '';
    this.serverError = false;
    if (this.changeRequired) {
      if (this.newPassword.length < 12 || this.newPassword.length > 128 || this.newPassword !== this.confirmPassword || this.newPassword === this.password) {
        this.errorMessage = this.text('كلمة المرور الجديدة يجب أن تكون مختلفة، من 12 إلى 128 حرفًا، ومتطابقة مع التأكيد.', 'The new password must be different, contain 12 to 128 characters, and match the confirmation.');
        return;
      }
      this.isLoading = true;
      this.authService.changeInitialPassword(this.changeToken, this.password, this.newPassword).subscribe({
        next: () => { this.isLoading = false; this.password = this.newPassword = this.confirmPassword = this.changeToken = ''; this.router.navigate(['/admin']); },
        error: () => { this.isLoading = false; this.serverError = true; this.errorMessage = this.text('تعذر تغيير كلمة المرور. حاول تسجيل الدخول مجددًا.', 'Could not change the password. Please sign in again.'); this.toast.show(this.errorMessage, 'error'); },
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
        this.serverError = true;
        this.errorMessage = err.status === 0
          ? this.text('تعذر الاتصال بالخادم. تأكد من تشغيل الباك إند وحاول مرة أخرى.', 'Could not reach the server. Check that the backend is running and try again.')
          : err.status === 429
            ? this.text('محاولات كثيرة، حاول لاحقًا.', 'Too many attempts. Try again later.')
            : err.status === 401
              ? this.text('اسم المستخدم أو كلمة المرور غير صحيحين.', 'Incorrect username or password.')
              : this.text('حدث خطأ في الخادم. حاول مرة أخرى.', 'A server error occurred. Try again.');
        const serverMessage = typeof err?.error?.message === 'string' ? err.error.message : '';
        this.toast.show(serverMessage || this.errorMessage, 'error');
      },
    });
  }
  goToPortfolio(): void { this.router.navigate(['/']); }
}
