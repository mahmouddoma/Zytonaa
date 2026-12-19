import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminDashboardService } from '../../../shared/services/dashboard/admin-dashboard.service';
import { AuthService } from '../../../shared/services/auth/auth.service';
import { DashboardOverviewDto } from '../../../shared/models/admin/admin.models';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';

type StatKey = 'categoriesCount' | 'productsCount' | 'newsCount' | 'pdfsCount';
interface OverviewStat {
  key: StatKey;
  label: string;
  icon: string;
  route: string;
}

interface QuickActionItem {
  label: string;
  icon: string;
  route: string;
  queryParams?: Record<string, string>;
  primary?: boolean;
}

@Component({
  selector: 'app-admin-overview',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslatePipe],
  templateUrl: './admin-overview.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './admin-overview.component.css',
})
export class AdminOverviewComponent implements OnInit {
  loading = true;
  loadError = false;
  overview: DashboardOverviewDto | null = null;

  readonly cards: OverviewStat[] = [
    { key: 'categoriesCount', label: 'adminTotalCategories', icon: 'bi-grid', route: '/admin/categories' },
    { key: 'productsCount', label: 'adminTotalProducts', icon: 'bi-box-seam', route: '/admin/products' },
    { key: 'newsCount', label: 'adminTotalNews', icon: 'bi-newspaper', route: '/admin/news' },
    { key: 'pdfsCount', label: 'adminTotalPdfs', icon: 'bi-file-earmark-pdf', route: '/admin/pdfs' },
  ];

  readonly quickActions: QuickActionItem[] = [
    {
      label: 'adminAddProduct',
      icon: 'bi-plus-lg',
      route: '/admin/products',
      queryParams: { action: 'create' },
      primary: true,
    },
    {
      label: 'adminAddArticle',
      icon: 'bi-newspaper',
      route: '/admin/news',
      queryParams: { action: 'create' },
    },
    {
      label: 'adminCategories',
      icon: 'bi-grid',
      route: '/admin/categories',
    },
    {
      label: 'adminPdfs',
      icon: 'bi-file-earmark-pdf',
      route: '/admin/pdfs',
    },
  ];

  constructor(
    private dashboardService: AdminDashboardService,
    public auth: AuthService,
  ) {}

  ngOnInit(): void {
    this.loadStats();
  }

  loadStats(): void {
    this.loading = true;
    this.loadError = false;
    this.dashboardService.getOverview().subscribe({
      next: (result) => {
        this.overview = result;
        this.loading = false;
      },
      error: () => {
        this.overview = null;
        this.loading = false;
        this.loadError = true;
      },
    });
  }
}
