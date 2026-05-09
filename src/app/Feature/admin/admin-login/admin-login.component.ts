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
  isLoading = false;
  otpSent = false;
  devOtp = '';

  constructor(private authService: AuthService, private router: Router) {}

  sendOtp(): void {
    this.errorMessage = '';
    this.isLoading = true;

    if (!this.email) {
      this.errorMessage = 'Please enter your admin email.';
      this.isLoading = false;
      return;
    }

    this.authService.requestOtp(this.email).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.otpSent = true;
        this.devOtp = response.code;
      },
      error: (err) => {
        console.error('OTP error:', err);
        this.isLoading = false;
        this.errorMessage = 'Could not create OTP. Try again.';
      },
    });
  }

  onSubmit(): void {
    this.errorMessage = '';

    if (!this.otpSent) {
      this.sendOtp();
      return;
    }

    if (!this.authService.verifyOtp(this.email, this.otp)) {
      this.errorMessage = 'Invalid or expired OTP.';
      this.otp = '';
      return;
    }

    this.router.navigate(['/admin']);
  }
}
