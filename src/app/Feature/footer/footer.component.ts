import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { ContentService } from '../../shared/services/content/content.service';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { MainInfoPublicDto } from '../../shared/models/admin/admin.models';
import { MainInfoService } from '../../shared/services/main-info/main-info.service';
import { LanguageService } from '../../shared/services/language/language.service';
import { logWarning } from '../../shared/utils/logger';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink, CommonModule, RouterLinkActive, TranslatePipe],
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.css'],
})
export class FooterComponent implements OnInit, OnDestroy {
  year = new Date().getFullYear();
  data: any;
  info: MainInfoPublicDto | null = null;
  private readonly destroy$ = new Subject<void>();

  constructor(
    private content: ContentService,
    private mainInfoService: MainInfoService,
    private languageService: LanguageService
  ) {
    this.content
      .getSection<any>('footer')
      .pipe(takeUntil(this.destroy$))
      .subscribe((f) => (this.data = f));
  }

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
    this.mainInfoService
      .getPublicInfo(this.languageService.language)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (info) => (this.info = info),
        error: (err) => logWarning('Could not load footer main info.', err),
      });
  }

  get address(): string {
    const primary = [...(this.info?.addresses ?? [])].sort(
      (a, b) =>
        Number(b.isPrimary ?? false) - Number(a.isPrimary ?? false) ||
        (a.displayOrder ?? 0) - (b.displayOrder ?? 0)
    )[0];
    return [primary?.line1, primary?.line2, primary?.city, primary?.state]
      .filter(Boolean)
      .join(' - ');
  }

  get phone(): string {
    return (
      this.info?.phones?.find((item) => item.isPrimary)?.number ||
      this.info?.phones?.[0]?.number ||
      this.info?.whatsAppPhone ||
      '+201066670226'
    );
  }
}
