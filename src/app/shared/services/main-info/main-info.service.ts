import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of, shareReplay, tap, throwError } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  MainInfoAdminDto,
  MainInfoPublicDto,
  MainInfoUpdatePayload,
} from '../../models/admin/admin.models';
import { toBackendAssetUrl } from '../../utils/api-url';

@Injectable({
  providedIn: 'root',
})
export class MainInfoService {
  private adminApiUrl = `${environment.apiUrl}/admin/main-info`;
  private publicApiUrl = `${environment.apiUrl}/main-info`;
  private readonly publicCache = new Map<string, Observable<MainInfoPublicDto | null>>();

  constructor(private http: HttpClient) {}

  getInfo(): Observable<MainInfoAdminDto | null> {
    return this.http.get<MainInfoAdminDto>(this.adminApiUrl).pipe(
      catchError((err) => {
        if (err?.status === 404) return of(null);
        return throwError(() => err);
      }),
    );
  }

  getPublicInfo(lang = 'ar'): Observable<MainInfoPublicDto | null> {
    const cached = this.publicCache.get(lang);
    if (cached) return cached;

    const request$ = this.http
      .get<MainInfoPublicDto>(this.publicApiUrl, { params: { lang } })
      .pipe(
        catchError((err) => {
          this.publicCache.delete(lang);
          if (err?.status === 404) return of(null);
          return throwError(() => err);
        }),
        map((info) =>
          info
            ? {
                ...info,
                logoUrl: toBackendAssetUrl(info.logoUrl),
              }
            : null
        ),
        shareReplay(1)
      );

    this.publicCache.set(lang, request$);
    return request$;
  }

  submitInfo(info: MainInfoUpdatePayload): Observable<MainInfoAdminDto> {
    return this.updateInfo(info);
  }

  updateInfo(info: MainInfoUpdatePayload): Observable<MainInfoAdminDto> {
    const formData = new FormData();
    const addresses = (info.addresses ?? [])
      .map((address) => ({
        ...address,
        line1Ar: this.clean(address.line1Ar),
        line1En: this.clean(address.line1En),
        line2Ar: this.clean(address.line2Ar),
        line2En: this.clean(address.line2En),
        cityAr: this.clean(address.cityAr),
        cityEn: this.clean(address.cityEn),
        stateAr: this.clean(address.stateAr),
        stateEn: this.clean(address.stateEn),
      }))
      .filter((address) => !!address.line1Ar);
    const phones = (info.phones ?? [])
      .map((phone) => ({
        ...phone,
        number: this.clean(phone.number),
        labelAr: this.clean(phone.labelAr),
        labelEn: this.clean(phone.labelEn),
      }))
      .filter((phone) => !!phone.number);

    this.appendIfPresent(formData, 'CompanyNameAr', this.clean(info.companyNameAr));
    this.appendIfPresent(formData, 'CompanyNameEn', info.companyNameEn);
    this.appendIfPresent(formData, 'WhoWeAreAr', info.whoWeAreAr);
    this.appendIfPresent(formData, 'WhoWeAreEn', info.whoWeAreEn);
    this.appendIfPresent(formData, 'PurposeAr', info.purposeAr);
    this.appendIfPresent(formData, 'PurposeEn', info.purposeEn);
    this.appendIfPresent(formData, 'LogoUrl', info.logoUrl);
    this.appendIfPresent(formData, 'Email', info.email);
    this.appendIfPresent(formData, 'WhatsAppPhone', info.whatsAppPhone);
    this.appendIfPresent(formData, 'FacebookUrl', info.facebookUrl);
    this.appendIfPresent(formData, 'InstagramUrl', info.instagramUrl);
    this.appendIfPresent(formData, 'LinkedInUrl', info.linkedInUrl);
    this.appendIfPresent(formData, 'MapUrl', info.mapUrl);
    formData.append('AddressesJson', JSON.stringify(addresses));
    formData.append('PhonesJson', JSON.stringify(phones));

    if (info.logo) {
      formData.append('Logo', info.logo);
    }

    return this.http.put<MainInfoAdminDto>(this.adminApiUrl, formData).pipe(
      tap(() => this.publicCache.clear())
    );
  }

  private appendIfPresent(
    formData: FormData,
    key: string,
    value: unknown,
  ): void {
    if (value === null || value === undefined) return;
    formData.append(key, String(value));
  }

  private clean(value: string | null | undefined): string {
    return (value ?? '').trim();
  }
}
