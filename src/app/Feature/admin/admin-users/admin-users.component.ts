import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subject, finalize, takeUntil } from 'rxjs';
import {
  AdminUserManagementDto,
  AdminUserUpsertRequest,
} from '../../../shared/models/admin/admin.models';
import { AdminUsersService } from '../../../shared/services/admin-users/admin-users.service';
import { LanguageService } from '../../../shared/services/language/language.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { logError } from '../../../shared/utils/logger';
import { AuthService } from '../../../shared/services/auth/auth.service';
import { Optional } from '@angular/core';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslatePipe],
  templateUrl: './admin-users.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './admin-users.component.css',
})
export class AdminUsersComponent implements OnInit, OnDestroy {
  users: AdminUserManagementDto[] = [];
  showModal = false;
  editMode = false;
  resetMode = false;
  showOwnPassword = false;
  ownCurrentPassword = '';
  ownNewPassword = '';
  ownConfirmPassword = '';
  ownPasswordError = '';
  ownPasswordNotice = '';
  ownPasswordSaving = false;
  selectedUser: AdminUserManagementDto | null = null;
  isLoading = false;
  errorMessage = '';
  detachedError = '';
  modalError = '';
  conflictUser: AdminUserManagementDto | null = null;
  rowErrors: Record<string, string> = {};
  private readonly destroyed$ = new Subject<void>();
  private readonly pendingAccounts = new Set<string>();
  private readonly staleAccounts = new Set<string>();
  private readonly pendingDialogs = new Set<number>();
  private dialogId = 0;
  private listId = 0;
  private hasLoadedList = false;

  form: AdminUserUpsertRequest = {
    displayName: '',
    email: '',
    isActive: true,
  };

  constructor(
    private adminUsersService: AdminUsersService,
    public languageService: LanguageService,
    @Optional() private authService: AuthService | null = null
  ) {}

  get canManage(): boolean {
    const current = this.authService?.getStoredUser();
    return !!current && this.users.some(user => user.id === current.id && user.isPrimary);
  }

  t(key: string): string {
    return this.languageService.t(key);
  }

  ngOnInit(): void {
    this.loadUsers();
  }

  ngOnDestroy(): void {
    this.clearOwnPassword();
    this.form.temporaryPassword = undefined;
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  clearOwnPassword(): void {
    this.ownCurrentPassword = this.ownNewPassword = this.ownConfirmPassword = '';
  }

  closeOwnPassword(): void {
    if (this.ownPasswordSaving) return;
    this.clearOwnPassword(); this.ownPasswordError = ''; this.showOwnPassword = false;
  }

  changeOwnPassword(): void {
    if (this.ownPasswordSaving || !this.authService) return;
    this.ownPasswordError = '';
    if (!this.ownCurrentPassword || this.ownNewPassword.trim().length === 0 || this.ownNewPassword.length < 12 || this.ownNewPassword.length > 128 || this.ownNewPassword !== this.ownConfirmPassword || this.ownNewPassword === this.ownCurrentPassword) {
      this.ownPasswordError = this.languageService.language === 'ar' ? 'أدخل كلمة المرور الحالية وكلمة مرور جديدة مختلفة من 12 إلى 128 حرفًا، ثم أكدها.' : 'Enter your current password and a different new password of 12 to 128 characters, then confirm it.';
      return;
    }
    this.ownPasswordSaving = true;
    this.authService.changePassword(this.ownCurrentPassword, this.ownNewPassword).pipe(takeUntil(this.destroyed$), finalize(() => this.ownPasswordSaving = false)).subscribe({
      next: () => { this.clearOwnPassword(); this.showOwnPassword = false; this.ownPasswordNotice = this.languageService.language === 'ar' ? 'تم تغيير كلمة المرور وتسجيل الخروج من الجلسات الأخرى.' : 'Password changed and other sessions signed out.'; },
      error: err => { this.ownPasswordError = err.status === 401 ? (this.languageService.language === 'ar' ? 'كلمة المرور الحالية غير صحيحة.' : 'The current password is incorrect.') : (this.languageService.language === 'ar' ? 'تعذر تغيير كلمة المرور. حاول مجددًا.' : 'Could not change the password. Try again.'); },
    });
  }

  isAccountBlocked(id: string): boolean {
    return this.pendingAccounts.has(id) || this.staleAccounts.has(id);
  }

  get isSaving(): boolean {
    return this.pendingDialogs.has(this.dialogId) || !!(this.selectedUser && this.isAccountBlocked(this.selectedUser.id));
  }

  loadUsers(): void {
    const requestId = ++this.listId;
    const staleAtStart = [...this.staleAccounts];
    this.isLoading = true;
    this.errorMessage = '';

    this.adminUsersService.getUsers().pipe(takeUntil(this.destroyed$)).subscribe({
      next: (users) => {
        if (requestId !== this.listId) return;
        this.users = users;
        this.hasLoadedList = true;
        staleAtStart.forEach((id) => this.staleAccounts.delete(id));
        this.isLoading = false;
      },
      error: (err) => {
        if (requestId !== this.listId) return;
        logError('Could not load admin users', err);
        this.errorMessage = this.t('adminCouldNotLoadUsers');
        this.isLoading = false;
      },
    });
  }

  openAddModal(): void {
    this.resetMode = false;
    this.form.temporaryPassword = undefined;
    this.dialogId++;
    this.modalError = '';
    this.conflictUser = null;
    this.editMode = false;
    this.selectedUser = null;
    this.form = { displayName: '', email: '', isActive: true };
    this.showModal = true;
  }

  openEditModal(user: AdminUserManagementDto): void {
    this.resetMode = false;
    if (this.isAccountBlocked(user.id)) return;
    this.form.temporaryPassword = undefined;
    this.dialogId++;
    this.modalError = '';
    this.conflictUser = null;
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

  openResetModal(user: AdminUserManagementDto): void {
    if (!this.canManage || user.isPrimary || this.isAccountBlocked(user.id)) return;
    this.openEditModal(user);
    this.resetMode = true;
  }

  closeModal(): void {
    this.form.temporaryPassword = undefined;
    this.dialogId++;
    this.modalError = '';
    this.showModal = false;
    this.editMode = false;
    this.selectedUser = null;
  }

  saveUser(): void {
    if (!this.showModal || this.isSaving) return;
    if (!this.form.displayName.trim() || !this.form.email.trim() || !this.form.username?.trim()) {
      this.modalError = this.t('adminNameEmailRequired');
      return;
    }

    if (((!this.editMode || this.resetMode) && !this.form.temporaryPassword) || (this.form.temporaryPassword && (this.form.temporaryPassword.length < 12 || this.form.temporaryPassword.length > 128))) {
      this.modalError = this.languageService.language === 'ar' ? 'كلمة المرور المؤقتة يجب أن تكون من 12 إلى 128 حرفًا.' : 'The temporary password must contain 12 to 128 characters.';
      return;
    }
    const selected = this.editMode ? this.selectedUser : null;
    const current = selected && this.users.find((user) => user.id === selected.id);
    if (selected && this.hasLoadedList && (!current || !this.sameAccount(selected, current))) {
      this.modalError = this.languageService.language === 'ar' ? 'تغيرت بيانات الحساب. احتفظ بتعديلاتك ثم أعد فتح الحساب من القائمة.' : 'This account has changed. Keep your edits, then reopen the account from the list.';
      return;
    }
    const origin = this.dialogId;
    const accountId = selected?.id;
    const submittedForm = { ...this.form };
    const payload = {
      displayName: this.form.displayName.trim(),
      email: this.form.email.trim().toLowerCase(),
      username: this.form.username.trim().toLowerCase(),
      isActive: this.form.isActive,
      ...(this.form.temporaryPassword ? { temporaryPassword: this.form.temporaryPassword } : {}),
    };

    this.modalError = '';
    this.pendingDialogs.add(origin);
    if (accountId) this.pendingAccounts.add(accountId);
    const request =
      accountId
        ? this.adminUsersService.updateUser(accountId, payload, selected!.version)
        : this.adminUsersService.createUser(payload);

    request.pipe(takeUntil(this.destroyed$), finalize(() => {
      this.pendingDialogs.delete(origin);
      if (accountId) this.pendingAccounts.delete(accountId);
    })).subscribe({
      next: (saved) => {
        this.staleAccounts.add(saved.id);
        if (this.showModal && this.dialogId === origin) {
          const unchanged = this.sameForm(this.form, submittedForm);
          if (this.form.temporaryPassword === submittedForm.temporaryPassword) this.form.temporaryPassword = undefined;
          if (unchanged) this.closeModal();
          else { this.editMode = true; this.selectedUser = saved; }
        }
        this.loadUsers();
      },
      error: (err) => {
        logError('Could not save admin user', err);
        if (err.status === 409 && accountId && this.showModal && this.dialogId === origin) {
          this.modalError = "This account changed. Review the current values before retrying.";
          this.staleAccounts.add(accountId);
          const conflictRequestId = ++this.listId;
          this.adminUsersService.getUsers().pipe(takeUntil(this.destroyed$)).subscribe({
            next: users => {
              if (!this.showModal || this.dialogId !== origin) return;
              if (conflictRequestId !== this.listId) {
                this.modalError = 'The account list changed. Your edits are preserved; reopen the account from the current list.';
                return;
              }
              this.users = users; this.hasLoadedList = true;
              this.conflictUser = users.find(u => u.id === accountId) ?? null;
              this.staleAccounts.delete(accountId);
              if (!this.conflictUser) this.modalError = 'The account no longer exists. Your edits remain available to copy.';
            },
            error: () => { if (this.showModal && this.dialogId === origin && conflictRequestId === this.listId) this.modalError = 'Could not load current account values. Your edits are preserved; refresh the list and reopen the account.'; },
          });
          return;
        }
      },
    });
  }

  toggleActive(user: AdminUserManagementDto): void {
    if (this.isAccountBlocked(user.id) || !this.isCurrentUserSnapshot(user)) return;
    const id = user.id;
    this.pendingAccounts.add(id);
    delete this.rowErrors[id];
    this.adminUsersService
      .updateUser(id, {
        displayName: user.displayName,
        email: user.email,
        isActive: !user.isActive,
      }, user.version)
      .pipe(takeUntil(this.destroyed$), finalize(() => this.pendingAccounts.delete(id))).subscribe({
        next: () => { this.staleAccounts.add(id); this.loadUsers(); },
        error: (err) => {
          logError('Could not update admin user status', err);
          if (err.status === 409) { this.rowErrors[id] = "Account changed. Refreshing the list; review before retrying."; this.staleAccounts.add(id); this.loadUsers(); return; }
        },
      });
  }

  deleteUser(user: AdminUserManagementDto): void {
    if (this.isAccountBlocked(user.id) || !this.isCurrentUserSnapshot(user)) return;
    if (!confirm(this.t('adminDeleteUserConfirm').replace('{name}', user.email))) return;
    const id = user.id;
    this.pendingAccounts.add(id);
    delete this.rowErrors[id];
    this.adminUsersService.deleteUser(id, user.version).pipe(takeUntil(this.destroyed$), finalize(() => this.pendingAccounts.delete(id))).subscribe({
      next: () => { this.staleAccounts.add(id); this.loadUsers(); },
      error: (err) => {
        logError('Could not delete admin user', err);
        if (err.status === 409) { this.rowErrors[id] = "Account changed. Refreshing the list; review before retrying."; this.staleAccounts.add(id); this.loadUsers(); return; }
      },
    });
  }

  acceptCurrentVersion(): void {
    if (!this.conflictUser) return;
    this.selectedUser = this.conflictUser;
    this.conflictUser = null;
    this.form.temporaryPassword = undefined;
    this.modalError = "Review your edits and re-enter any temporary password before saving.";
  }

  private isCurrentUserSnapshot(user: AdminUserManagementDto): boolean {
    if (!this.hasLoadedList) return true;
    const current = this.users.find((entry) => entry.id === user.id);
    return !!current && this.sameAccount(user, current);
  }

  private sameAccount(a: AdminUserManagementDto, b: AdminUserManagementDto): boolean {
    return a.version === b.version && a.id === b.id && a.displayName === b.displayName && a.email === b.email && a.username === b.username && a.isActive === b.isActive && a.updatedAtUtc === b.updatedAtUtc;
  }

  private sameForm(a: AdminUserUpsertRequest, b: AdminUserUpsertRequest): boolean {
    return a.displayName === b.displayName && a.email === b.email && a.username === b.username && a.isActive === b.isActive && a.temporaryPassword === b.temporaryPassword;
  }
}
