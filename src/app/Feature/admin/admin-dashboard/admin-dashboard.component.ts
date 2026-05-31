import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../shared/services/auth/auth.service';
import { AdminDashboardService } from '../../../shared/services/dashboard/admin-dashboard.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslatePipe],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css',
})
export class AdminDashboardComponent implements OnInit {
  readonly permissions = {
    dashboard: 'dashboard:read',
    content: 'content:write',
    messages: 'messages:manage',
    translations: 'translations:manage',
    users: 'users:manage',
    audit: 'audit:read',
  };

  sidebarOpen = true;
  stats = {
    categories: 0,
    products: 0,
    news: 0,
    pdfs: 0,
    contactMessages: 0,
    newContactMessages: 0,
    liveEdits: 0,
    translations: 0,
  };

  constructor(
    private authService: AuthService,
    private dashboardService: AdminDashboardService
  ) {}

  ngOnInit(): void {
    this.loadStats();
  }

  loadStats(): void {
    if (!this.hasPermission(this.permissions.dashboard)) return;

    this.dashboardService.getOverview().subscribe((overview) => {
      this.stats = {
        categories: overview.categoriesCount,
        products: overview.productsCount,
        news: overview.newsCount,
        pdfs: overview.pdfsCount,
        contactMessages: overview.contactMessagesCount,
        newContactMessages: overview.newContactMessagesCount,
        liveEdits: overview.liveEditsCount,
        translations: overview.translationsCount,
      };
    });
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  hasPermission(permission: string): boolean {
    return this.authService.hasPermission(permission);
  }

  logout(): void {
    this.authService.logout();
  }
}
