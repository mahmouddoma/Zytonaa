import { Component } from '@angular/core';
import { LanguageService } from '../../shared/services/language/language.service';

@Component({
  selector: 'app-access-denied',
  standalone: true,
  template: `<section aria-labelledby="access-denied-title">
    <h1 id="access-denied-title">{{ language.language === 'ar' ? 'تم رفض الوصول' : 'Access denied' }}</h1>
    <p>{{ language.language === 'ar' ? 'لا توجد صفحات إدارية متاحة لحسابك. تواصل مع المسؤول لطلب الوصول.' : 'No administrative pages are available to your account. Contact an administrator to request access.' }}</p>
  </section>`,
})
export class AccessDeniedComponent {
  constructor(public language: LanguageService) {}
}
