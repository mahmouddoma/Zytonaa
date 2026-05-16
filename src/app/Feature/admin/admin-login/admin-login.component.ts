import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../shared/services/auth/auth.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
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

  constructor(private authService: AuthService, private router: Router) {}

  sendOtp(): void {
    this.errorMessage = '';
    this.deliveryMessage = '';
    this.isLoading = true;

    if (!this.email) {
      this.errorMessage = 'Please enter your admin email.';
      this.isLoading = false;
      return;
    }

    this.authService.requestOtp(this.email).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.sent) {
          this.otpSent = true;
          this.deliveryMessage = 'OTP sent to your email.';
        } else {
          this.errorMessage = 'Email delivery failed. Check SMTP settings.';
        }
      },
      error: (err) => {
        console.error('OTP error:', err);
        this.isLoading = false;
        this.errorMessage =
          err?.status === 429
            ? 'Too many OTP requests. Wait a few minutes, then try again.'
            : err?.error?.message || 'Could not create OTP. Try again.';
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
        console.error('OTP verify error:', err);
        this.isLoading = false;
        this.errorMessage = 'Invalid or expired OTP.';
        this.otp = '';
      },
    });
  }
}
