import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { CategoryService } from '../../shared/services/category/category.service';
import { Category } from '../../shared/models/admin/admin.models';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { LanguageService } from '../../shared/services/language/language.service';
import { logError } from '../../shared/utils/logger';

@Component({
  selector: 'app-home-component',
  imports: [RouterLink, CommonModule, TranslatePipe],
  templateUrl: './home-component.component.html',
  styleUrl: './home-component.component.css',
})
export class HomeComponentComponent implements OnInit, OnDestroy {
  categories: Category[] = [];
  selectedCategory: Category | null = null;
  categoryDetailsLoading = false;
  private readonly destroy$ = new Subject<void>();

  constructor(
    private categoryService: CategoryService,
    private languageService: LanguageService
  ) {}

  ngOnInit(): void {
    this.languageService.languageChanges$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.loadCategories());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadCategories(): void {
    this.categoryService
      .getCategories()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (cats) => {
          this.categories = cats;
        },
        error: (err) => {
          logError('Error fetching categories:', err);
        },
      });
  }

  openCategoryDetails(category: Category): void {
    this.selectedCategory = category;
    if (!category.id) return;

    this.categoryDetailsLoading = true;
    this.categoryService
      .getCategoryDetails(String(category.id))
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (details) => {
          this.selectedCategory = details;
          this.categoryDetailsLoading = false;
        },
        error: (err) => {
          logError('Error fetching category details:', err);
          this.categoryDetailsLoading = false;
        },
      });
  }
}
