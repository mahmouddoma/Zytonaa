import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CategoryService } from '../../../shared/services/category/category.service';
import { ProductService } from '../../../shared/services/product/product.service';
import { NewsService } from '../../../shared/services/news/news.service';
import { PdfService } from '../../../shared/services/pdf/pdf.service';

@Component({
  selector: 'app-admin-overview',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-overview.component.html',
  styleUrl: './admin-overview.component.css',
})
export class AdminOverviewComponent implements OnInit {
  stats = {
    categories: 0,
    products: 0,
    news: 0,
    pdfs: 0,
  };

  constructor(
    private categoryService: CategoryService,
    private productService: ProductService,
    private newsService: NewsService,
    private pdfService: PdfService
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
}
