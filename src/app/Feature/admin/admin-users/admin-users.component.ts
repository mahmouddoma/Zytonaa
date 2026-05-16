import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  AdminDashboardUser,
  AdminUsersService,
  AdminUserPayload,
} from '../../../shared/services/admin-users/admin-users.service';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-users.component.html',
  styleUrl: './admin-users.component.css',
})
export class AdminUsersComponent implements OnInit {
  users: AdminDashboardUser[] = [];
  showModal = false;
  editMode = false;
  selectedUser: AdminDashboardUser | null = null;
  isLoading = false;
  errorMessage = '';

  form: AdminUserPayload = {
    displayName: '',
    email: '',
    isActive: true,
  };

  constructor(private adminUsersService: AdminUsersService) {}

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
        console.error('Could not load admin users', err);
        this.errorMessage = 'Could not load admin users.';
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

  openEditModal(user: AdminDashboardUser): void {
    this.editMode = true;
    this.selectedUser = user;
    this.form = {
      displayName: user.displayName,
      email: user.email,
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
    if (!this.form.displayName.trim() || !this.form.email.trim()) {
      this.errorMessage = 'Name and email are required.';
      return;
    }

    const payload = {
      displayName: this.form.displayName.trim(),
      email: this.form.email.trim().toLowerCase(),
      isActive: this.form.isActive,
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
        console.error('Could not save admin user', err);
        this.errorMessage = err?.error?.message || err?.error || 'Could not save admin user.';
      },
    });
  }

  toggleActive(user: AdminDashboardUser): void {
    this.adminUsersService
      .updateUser(user.id, {
        displayName: user.displayName,
        email: user.email,
        isActive: !user.isActive,
      })
      .subscribe({
        next: () => this.loadUsers(),
        error: (err) => {
          console.error('Could not update admin user status', err);
          this.errorMessage = err?.error?.message || err?.error || 'Could not update status.';
        },
      });
  }

  deleteUser(user: AdminDashboardUser): void {
    if (!confirm(`Delete admin user "${user.email}"?`)) return;

    this.adminUsersService.deleteUser(user.id).subscribe({
      next: () => this.loadUsers(),
      error: (err) => {
        console.error('Could not delete admin user', err);
        this.errorMessage = err?.error?.message || err?.error || 'Could not delete admin user.';
      },
    });
  }
}
