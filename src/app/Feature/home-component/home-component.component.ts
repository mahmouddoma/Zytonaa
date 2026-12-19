import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, HostListener, ChangeDetectionStrategy } from '@angular/core';
import { Subject, catchError, of, switchMap, takeUntil } from 'rxjs';
import { CategoryService } from '../../shared/services/category/category.service';
import { Category, Product } from '../../shared/models/admin/admin.models';
import { ProductService } from '../../shared/services/product/product.service';
import { RevealDirective } from '../../shared/directives/reveal.directive';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { LanguageService } from '../../shared/services/language/language.service';
import {
  PublicSectionId,
  SectionNavigationService,
} from '../../shared/services/navigation/section-navigation.service';
import { logError } from '../../shared/utils/logger';

@Component({
  selector: 'app-home-component',
  standalone: true,
  imports: [CommonModule, TranslatePipe, RevealDirective],
  templateUrl: './home-component.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './home-component.component.css',
})
export class HomeComponentComponent implements OnInit, OnDestroy {
  categories: Category[] = [];
  stageProducts: Product[] = [];
  openService: number | null = null;
  selectedCategory: Category | null = null;
  categoryDetailsLoading = false;
  categoriesError = false;
  private readonly destroy$ = new Subject<void>();
  private readonly categoriesTrigger$ = new Subject<void>();
  private readonly heroRefresh$ = new Subject<void>();
  private readonly categoryDetailsTrigger$ = new Subject<string>();
  private readonly categoryDetailsCancel$ = new Subject<void>();
  private closeCategoryAfterOpening = false;

  constructor(
    private categoryService: CategoryService,
    private productService: ProductService,
    public languageService: LanguageService,
    private sectionNav: SectionNavigationService
  ) {}

  ngOnInit(): void {
    this.categoriesTrigger$
      .pipe(
        switchMap(() => {
          this.categoriesError = false;
          return this.categoryService.getCategories().pipe(
            catchError((err) => {
              logError('Error fetching categories:', err);
              return of(null);
            })
          );
        }),
        takeUntil(this.destroy$)
      )
      .subscribe((cats) => {
        if (!cats) {
          this.categoriesError = true;
          return;
        }
        this.categories = cats;
      });

    this.categoryDetailsTrigger$
      .pipe(
        switchMap((id) =>
          this.categoryService.getCategoryDetails(id).pipe(
            takeUntil(this.categoryDetailsCancel$),
            catchError((err) => {
              logError('Error fetching category details:', err);
              return of(null);
            })
          )
        ),
        takeUntil(this.destroy$)
      )
      .subscribe((details) => {
        if (details) this.selectedCategory = details;
        this.categoryDetailsLoading = false;
      });

    this.languageService.languageChanges$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        const hadSelection = !!this.selectedCategory;
        this.cancelCategoryDetails();
        this.selectedCategory = null;
        if (hadSelection) {
          this.closeCategoryAfterOpening = true;
          this.closeCategoryModal();
        }
        this.categoriesTrigger$.next();
        this.heroRefresh$.next();
        this.productService.getProductsPage(1, 8).pipe(takeUntil(this.heroRefresh$), takeUntil(this.destroy$)).subscribe({
          next: result => this.stageProducts = result.items.filter(product => !!product.img).slice(0, 5),
          error: err => logError('Error fetching hero products:', err),
        });
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  reloadCategories(): void {
    this.categoriesTrigger$.next();
  }

  stageVars(i: number, n: number): Record<string, string | number> {
    const d = i - (n - 1) / 2;
    return { '--i': i, '--x': `${d * 80}px`, '--y': `${Math.round(d * d * 16)}px`, '--r': `${d * 6}deg`, '--z': 10 - Math.round(Math.abs(d)) };
  }

  useFallback(event: Event): void {
    const image = event.target as HTMLImageElement;
    if (!image.dataset['fallback']) { image.dataset['fallback'] = 'true'; image.src = 'assets/images/product1.jpg'; }
  }

  toggleService(index: number): void {
    this.openService = this.openService === index ? null : index;
  }

  navigateToSection(event: Event, sectionId: PublicSectionId): void {
    event.preventDefault();
    this.sectionNav.scrollToSection(sectionId);
  }

  @HostListener('document:hide.bs.modal', ['$event'])
  onCategoryModalHide(event: Event): void {
    if ((event.target as HTMLElement | null)?.id !== 'categoryDetailsModal') return;
    this.closeCategoryAfterOpening = false;
    this.cancelCategoryDetails();
  }

  @HostListener('document:shown.bs.modal', ['$event'])
  onCategoryModalShown(event: Event): void {
    if ((event.target as HTMLElement | null)?.id === 'categoryDetailsModal' && this.closeCategoryAfterOpening) this.closeCategoryModal();
  }

  private closeCategoryModal(): void {
    if (typeof document !== 'undefined') document.querySelector<HTMLButtonElement>('#categoryDetailsModal .btn-close')?.click();
  }

  private cancelCategoryDetails(): void {
    this.categoryDetailsCancel$.next();
    this.categoryDetailsLoading = false;
  }

  openCategoryDetails(category: Category): void {
    this.closeCategoryAfterOpening = false;
    this.cancelCategoryDetails();
    this.selectedCategory = category;
    if (!category.id) return;

    this.categoryDetailsLoading = true;
    this.categoryDetailsTrigger$.next(String(category.id));
  }

  get directionalArrowIcon(): string {
    return this.languageService.language === 'ar' ? 'fa-arrow-left' : 'fa-arrow-right';
  }
}
