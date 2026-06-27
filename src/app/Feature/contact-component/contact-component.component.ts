import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Subject, takeUntil } from 'rxjs';
import { ContentService } from '../../shared/services/content/content.service';
import { ContactMailService } from '../../shared/services/contact-mail/contact-mail.service';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { MainInfoService } from '../../shared/services/main-info/main-info.service';
import { LanguageService } from '../../shared/services/language/language.service';
import { isAllowedMapEmbedUrl } from '../../shared/utils/api-url';
import { logError, logWarning } from '../../shared/utils/logger';

interface ContactInfo {
  address: string;
  email: string;
  phones: string[];
}

@Component({
  selector: 'app-contact-component',
  imports: [CommonModule, FormsModule, TranslatePipe],
  templateUrl: './contact-component.component.html',
  styleUrls: ['./contact-component.component.css'],
})
export class ContactComponentComponent implements OnInit, OnDestroy {
  model = { name: '', email: '', message: '' };

  title = '';
  intro = '';
  info: ContactInfo = { address: '', email: '', phones: [] };
  mapUrl: SafeResourceUrl | null = null;
  whatsappPhone = '201066670226';

  labels = { name: '', email: '', message: '' };

  placeholders = {
    name: 'Full name',
    email: 'name@example.com',
    message: 'Write your message here...',
  };

  buttons = { send: '', cancel: '' };
  successMessage = '';
  isSending = false;
  private readonly destroy$ = new Subject<void>();

  constructor(
    private content: ContentService,
    private mailService: ContactMailService,
    private mainInfoService: MainInfoService,
    private languageService: LanguageService,
    private sanitizer: DomSanitizer
  ) {}

  t(key: string): string {
    return this.languageService.t(key);
  }

  ngOnInit(): void {
    this.applyLocalTranslations();

    this.content
      .getSection<any>('contact')
      .pipe(takeUntil(this.destroy$))
      .subscribe((c) => {
        if (!c) return;

        this.title = c.title || this.title;
        this.intro = c.intro || this.intro;

        const ci = c.info || {};
        this.info = {
          address: ci.address || this.info.address,
          email: ci.email || this.info.email,
          phones: Array.isArray(ci.phones)
            ? ci.phones
            : [ci.phone].filter((x: string) => !!x),
        };

        this.setMapUrl(c.mapUrl || '');
        this.labels = c.form?.labels || this.labels;
        this.placeholders = c.form?.placeholders || this.placeholders;
        this.buttons = c.form?.buttons || this.buttons;
      });

    this.languageService.languageChanges$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.applyLocalTranslations();
        this.loadMainInfo();
      });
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
        next: (info) => {
          if (!info) return;

          const primaryAddress = [...info.addresses].sort(
            (a, b) =>
              Number(b.isPrimary ?? false) - Number(a.isPrimary ?? false) ||
              (a.displayOrder ?? 0) - (b.displayOrder ?? 0)
          )[0];
          const phones = info.phones
            .map((phone) => phone.number)
            .filter((phone): phone is string => !!phone);

          this.info = {
            address: this.formatAddress(primaryAddress) || this.info.address,
            email: info.email || this.info.email,
            phones: phones.length ? phones : this.info.phones,
          };
          this.whatsappPhone =
            this.cleanPhone(info.whatsAppPhone || phones[0]) || this.whatsappPhone;
          this.setMapUrl(info.mapUrl || '');
        },
        error: (err) => logWarning('Could not load public main info.', err),
      });
  }

  private applyLocalTranslations(): void {
    this.successMessage = this.t('contactSuccessMessage');
  }

  submitEmail() {
    if (!this.model.name || !this.model.email || !this.model.message) return;

    this.isSending = true;
    this.mailService
      .sendMessage({
        name: this.model.name,
        email: this.model.email,
        subject: this.t('contactFormSubject'),
        message: this.model.message,
      })
      .subscribe({
        next: () => {
          this.isSending = false;
          alert(this.successMessage);
          this.model = { name: '', email: '', message: '' };
        },
        error: (err) => {
          logError('Contact message error:', err);
          this.isSending = false;
          alert(this.t('contactSendError'));
        },
      });
  }

  submitWhatsApp() {
    if (!this.model.name || !this.model.message) return;

    const text = encodeURIComponent(
      `${this.t('whatsappHello')}\n${this.t('name')}: ${this.model.name}\n\n${this.model.message}`
    );

    window.open(
      `https://wa.me/${this.whatsappPhone}?text=${text}`,
      '_blank',
      'noopener,noreferrer'
    );
  }

  private setMapUrl(url: string): void {
    if (!isAllowedMapEmbedUrl(url)) {
      this.mapUrl = null;
      return;
    }

    this.mapUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  private formatAddress(address?: {
    line1?: string | null;
    line2?: string | null;
    city?: string | null;
    state?: string | null;
  }): string {
    if (!address) return '';
    return [address.line1, address.line2, address.city, address.state]
      .filter(Boolean)
      .join(' - ');
  }

  private cleanPhone(phone?: string | null): string {
    return (phone || '').replace(/[^\d]/g, '');
  }
}
