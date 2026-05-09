import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../shared/services/auth/auth.service';
import { CategoryService } from '../../../shared/services/category/category.service';
import { ProductService } from '../../../shared/services/product/product.service';
import { NewsService } from '../../../shared/services/news/news.service';
import { PdfService } from '../../../shared/services/pdf/pdf.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css',
})
export class AdminDashboardComponent implements OnInit {
  sidebarOpen = true;
  stats = {
    categories: 0,
    products: 0,
    news: 0,
    pdfs: 0,
  };

  constructor(
    private authService: AuthService,
    private categoryService: CategoryService,
    private productService: ProductService,
    private newsService: NewsService,
    private pdfService: PdfService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadStats();
  }

  loadStats(): void {
    this.categoryService.getCategories().subscribe((cats) => {
      this.stats.categories = cats.length;
    });
    this.productService.getProducts().subscribe((prods) => {
      this.stats.products = prods.length;
    });
    this.newsService.getNews().subscribe((news) => {
      this.stats.news = news.length;
    });
    this.pdfService.getPdfs().subscribe((pdfs) => {
      this.stats.pdfs = pdfs.length;
    });
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/admin/login']);
  }
}
