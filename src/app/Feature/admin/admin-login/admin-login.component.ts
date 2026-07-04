import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../shared/services/auth/auth.service';
import { LanguageService } from '../../../shared/services/language/language.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { logError } from '../../../shared/utils/logger';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslatePipe],
  templateUrl: './admin-login.component.html',
  styleUrl: './admin-login.component.css',
})
export class AdminLoginComponent {
  email = '';
  otp = '';
  errorMessage = '';
  deliveryMessage = '';
  isLoading = false;
  otpSent = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private languageService: LanguageService
  ) {}

  t(key: string): string {
    return this.languageService.t(key);
  }

  sendOtp(): void {
    this.errorMessage = '';
    this.deliveryMessage = '';
    this.isLoading = true;

    if (!this.email) {
      this.errorMessage = this.t('adminEnterEmail');
      this.isLoading = false;
      return;
    }

    this.authService.requestOtp(this.email).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.sent) {
          this.otpSent = true;
          this.deliveryMessage = this.t('adminOtpSent');
        } else {
          this.errorMessage = this.t('adminOtpDeliveryFailed');
        }
      },
      error: (err) => {
        logError('OTP error:', err);
        this.isLoading = false;
        this.errorMessage =
          err?.status === 429
            ? this.t('adminTooManyOtp')
            : err?.error?.message || this.t('adminCouldNotCreateOtp');
      },
    });
  }

  onSubmit(): void {
    this.errorMessage = '';

    if (!this.otpSent) {
      this.sendOtp();
      return;
    }

    this.isLoading = true;
    this.authService.verifyOtp(this.email, this.otp).subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigate(['/admin']);
      },
      error: (err) => {
        logError('OTP verify error:', err);
        this.isLoading = false;
        this.errorMessage = this.t('adminInvalidOtp');
        this.otp = '';
      },
    });
  }

  goToPortfolio(): void {
    this.router.navigate(['/']);
  }
}
