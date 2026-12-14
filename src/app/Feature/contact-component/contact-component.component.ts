
import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Subject, takeUntil } from 'rxjs';
import { ContactMailService } from '../../shared/services/contact-mail/contact-mail.service';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { MainInfoService } from '../../shared/services/main-info/main-info.service';
import { LanguageService } from '../../shared/services/language/language.service';
import { isAllowedMapEmbedUrl } from '../../shared/utils/api-url';
import {
  DEFAULT_EMAIL,
  DEFAULT_WHATSAPP_PHONE,
  buildWhatsappUrl,
  getPrimaryAddressText,
  getSortedPhoneNumbers,
} from '../../shared/utils/main-info.helper';
import { logError, logWarning } from '../../shared/utils/logger';

interface ContactInfo {
  address: string;
  email: string;
  phones: string[];
}

@Component({
  selector: 'app-contact-component',
  standalone: true,
  imports: [FormsModule, TranslatePipe],
  templateUrl: './contact-component.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./contact-component.component.css'],
})
export class ContactComponentComponent implements OnInit, OnDestroy {
  model = { name: '', email: '', message: '' };

  info: ContactInfo = {
    address: '',
    email: DEFAULT_EMAIL,
    phones: [`+${DEFAULT_WHATSAPP_PHONE}`],
  };
  mapUrl: SafeResourceUrl | null = null;
  whatsappPhone: string | null = DEFAULT_WHATSAPP_PHONE;

  isSending = false;
  submitStatus: 'idle' | 'success' | 'error' = 'idle';
  private readonly destroy$ = new Subject<void>();
  private readonly mainInfoRefresh$ = new Subject<void>();

  constructor(
    private mailService: ContactMailService,
    private mainInfoService: MainInfoService,
    private languageService: LanguageService,
    private sanitizer: DomSanitizer
  ) {}

  t(key: string): string {
    return this.languageService.t(key);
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
    this.mainInfoRefresh$.next();
    this.info = { ...this.info, address: '' };
    this.mainInfoService
      .getPublicInfo(this.languageService.language)
      .pipe(takeUntil(this.mainInfoRefresh$), takeUntil(this.destroy$))
      .subscribe({
        next: (info) => {
          if (!info) return;

          const phones = getSortedPhoneNumbers(info);
          this.info = {
            address: getPrimaryAddressText(info) || this.info.address,
            email: info.email || this.info.email,
            phones: phones.length ? phones : this.info.phones,
          };
          this.whatsappPhone = info.whatsAppPhone || phones[0] || this.whatsappPhone;
          this.setMapUrl(info.mapUrl || '');
        },
        error: (err) => logWarning('Could not load public main info.', err),
      });
  }

  submitEmail(form: NgForm): void {
    if (this.isSending || form.invalid) return;
    const name = this.model.name.trim();
    const email = this.model.email.trim();
    const message = this.model.message.trim();
    if (!name || !email || !message) return;

    this.isSending = true;
    this.submitStatus = 'idle';

    this.mailService
      .sendMessage({
        name,
        email,
        subject: this.t('contactFormSubject'),
        message,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.isSending = false;
          this.submitStatus = 'success';
          form.resetForm({ name: '', email: '', message: '' });
        },
        error: (err) => {
          logError('Contact message error:', err);
          this.isSending = false;
          this.submitStatus = 'error';
        },
      });
  }

  submitWhatsApp(): void {
    const name = this.model.name.trim();
    const message = this.model.message.trim();
    if (!name || !message) return;

    const text = `${this.t('whatsappHello')}\n${this.t('name')}: ${name}\n\n${message}`;
    window.open(
      buildWhatsappUrl(this.whatsappPhone, text),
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
}
