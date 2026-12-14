import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  AdminUserManagementDto,
  AdminUserUpsertRequest,
} from '../../../shared/models/admin/admin.models';
import { AdminUsersService } from '../../../shared/services/admin-users/admin-users.service';
import { LanguageService } from '../../../shared/services/language/language.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { logError } from '../../../shared/utils/logger';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslatePipe],
  templateUrl: './admin-users.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './admin-users.component.css',
})
export class AdminUsersComponent implements OnInit {
  users: AdminUserManagementDto[] = [];
  showModal = false;
  editMode = false;
  selectedUser: AdminUserManagementDto | null = null;
  isLoading = false;
  errorMessage = '';

  form: AdminUserUpsertRequest = {
    displayName: '',
    email: '',
    isActive: true,
  };

  constructor(
    private adminUsersService: AdminUsersService,
    public languageService: LanguageService
  ) {}

  t(key: string): string {
    return this.languageService.t(key);
  }

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.adminUsersService.getUsers().subscribe({
      next: (users) => {
        this.users = users;
        this.isLoading = false;
      },
      error: (err) => {
        logError('Could not load admin users', err);
        this.errorMessage = this.t('adminCouldNotLoadUsers');
        this.isLoading = false;
      },
    });
  }

  openAddModal(): void {
    this.editMode = false;
    this.selectedUser = null;
    this.form = { displayName: '', email: '', isActive: true };
    this.showModal = true;
  }

  openEditModal(user: AdminUserManagementDto): void {
    this.editMode = true;
    this.selectedUser = user;
    this.form = {
      displayName: user.displayName,
      email: user.email,
      username: user.username ?? '',
      isActive: user.isActive,
    };
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.editMode = false;
    this.selectedUser = null;
  }

  saveUser(): void {
    if (!this.form.displayName.trim() || !this.form.email.trim() || !this.form.username?.trim()) {
      this.errorMessage = this.t('adminNameEmailRequired');
      return;
    }

    if ((!this.editMode && !this.form.temporaryPassword) || (this.form.temporaryPassword && (this.form.temporaryPassword.length < 12 || this.form.temporaryPassword.length > 128))) {
      this.errorMessage = this.languageService.language === 'ar' ? 'كلمة المرور المؤقتة يجب أن تكون من 12 إلى 128 حرفًا.' : 'The temporary password must contain 12 to 128 characters.';
      return;
    }
    const payload = {
      displayName: this.form.displayName.trim(),
      email: this.form.email.trim().toLowerCase(),
      username: this.form.username.trim().toLowerCase(),
      isActive: this.form.isActive,
      ...(this.form.temporaryPassword ? { temporaryPassword: this.form.temporaryPassword } : {}),
    };

    const request =
      this.editMode && this.selectedUser
        ? this.adminUsersService.updateUser(this.selectedUser.id, payload)
        : this.adminUsersService.createUser(payload);

    request.subscribe({
      next: () => {
        this.closeModal();
        this.loadUsers();
      },
      error: (err) => {
        logError('Could not save admin user', err);
        this.errorMessage =
          err?.error?.message || err?.error || this.t('adminCouldNotSaveUser');
      },
    });
  }

  toggleActive(user: AdminUserManagementDto): void {
    this.adminUsersService
      .updateUser(user.id, {
        displayName: user.displayName,
        email: user.email,
        isActive: !user.isActive,
      })
      .subscribe({
        next: () => this.loadUsers(),
        error: (err) => {
          logError('Could not update admin user status', err);
          this.errorMessage =
            err?.error?.message || err?.error || this.t('adminCouldNotUpdateStatus');
        },
      });
  }

  deleteUser(user: AdminUserManagementDto): void {
    if (!confirm(this.t('adminDeleteUserConfirm').replace('{name}', user.email))) return;

    this.adminUsersService.deleteUser(user.id).subscribe({
      next: () => this.loadUsers(),
      error: (err) => {
        logError('Could not delete admin user', err);
        this.errorMessage =
          err?.error?.message || err?.error || this.t('adminCouldNotDeleteUser');
      },
    });
  }
}
