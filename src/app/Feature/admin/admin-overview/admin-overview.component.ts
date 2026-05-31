import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminDashboardService } from '../../../shared/services/dashboard/admin-dashboard.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-admin-overview',
  standalone: true,
  imports: [CommonModule, TranslatePipe],
  templateUrl: './admin-overview.component.html',
  styleUrl: './admin-overview.component.css',
})
export class AdminOverviewComponent implements OnInit {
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

  constructor(private dashboardService: AdminDashboardService) {}

  ngOnInit(): void {
    this.loadStats();
  }

  loadStats(): void {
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
}
