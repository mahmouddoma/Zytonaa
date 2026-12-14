
import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { MainInfoPublicDto } from '../../shared/models/admin/admin.models';
import { MainInfoService } from '../../shared/services/main-info/main-info.service';
import { LanguageService } from '../../shared/services/language/language.service';
import {
  PublicSectionId,
  SectionNavigationService,
} from '../../shared/services/navigation/section-navigation.service';
import {
  DEFAULT_EMAIL,
  getPrimaryAddressText,
  getPrimaryPhone,
} from '../../shared/utils/main-info.helper';
import { logWarning } from '../../shared/utils/logger';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './footer.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./footer.component.css'],
})
export class FooterComponent implements OnInit, OnDestroy {
  year = new Date().getFullYear();
  info: MainInfoPublicDto | null = null;
  readonly quickLinks: ReadonlyArray<{ id: PublicSectionId; labelKey: string }> = [
    { id: 'home', labelKey: 'home' },
    { id: 'about', labelKey: 'about' },
    { id: 'products', labelKey: 'products' },
    { id: 'news', labelKey: 'news' },
    { id: 'contact', labelKey: 'contact' },
  ];
  private readonly destroy$ = new Subject<void>();
  private readonly mainInfoRefresh$ = new Subject<void>();

  constructor(
    private mainInfoService: MainInfoService,
    private languageService: LanguageService,
    private sectionNav: SectionNavigationService
  ) {}

  ngOnInit(): void {
    this.languageService.languageChanges$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.loadMainInfo());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadMainInfo(): void {
    this.mainInfoRefresh$.next();
    this.info = null;
    this.mainInfoService
      .getPublicInfo(this.languageService.language)
      .pipe(takeUntil(this.mainInfoRefresh$), takeUntil(this.destroy$))
      .subscribe({
        next: (info) => (this.info = info),
        error: (err) => logWarning('Could not load footer main info.', err),
      });
  }

  navigateToSection(event: Event, sectionId: PublicSectionId): void {
    event.preventDefault();
    this.sectionNav.scrollToSection(sectionId);
  }

  get address(): string {
    return getPrimaryAddressText(this.info);
  }

  get phone(): string {
    return getPrimaryPhone(this.info);
  }

  get email(): string {
    return this.info?.email || DEFAULT_EMAIL;
  }
}
