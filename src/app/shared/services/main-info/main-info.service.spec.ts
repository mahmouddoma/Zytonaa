import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../../environments/environment';
import { MainInfoService } from './main-info.service';

describe('Public company information cache', () => {
  let service: MainInfoService;
  let http: HttpTestingController;
  const url = `${environment.apiUrl}/main-info`;
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(MainInfoService);http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('shares duplicate public reads and separates Arabic and English responses', () => {
    const values: string[] = [];
    service.getPublicInfo('ar').subscribe(info => values.push(info!.companyName));
    service.getPublicInfo('ar').subscribe(info => values.push(info!.companyName));
    service.getPublicInfo('en').subscribe(info => values.push(info!.companyName));
    const requests = http.match(request => request.url === url);
    expect(requests.length).toBe(2);
    for (const request of requests) request.flush({ companyName: request.request.params.get('lang'), logoUrl: '' });
    expect(values).toEqual(['ar', 'ar', 'en']);
  });

  it('invalidates both public languages only after a successful administrator update', () => {
    service.getPublicInfo('ar').subscribe();service.getPublicInfo('en').subscribe();
    http.match(request => request.url === url).forEach(request => request.flush({ companyName: 'Before', logoUrl: '' }));
    service.updateInfo({ companyNameAr: 'Updated', addresses: [], phones: [] }).subscribe();
    http.expectOne(`${environment.apiUrl}/admin/main-info`).flush({ companyNameAr: 'Updated' });
    const values: string[] = [];
    service.getPublicInfo('ar').subscribe(info => values.push(info!.companyName));
    service.getPublicInfo('en').subscribe(info => values.push(info!.companyName));
    const fresh = http.match(request => request.url === url);expect(fresh.length).toBe(2);
    fresh.forEach(request => request.flush({ companyName: 'Updated', logoUrl: '' }));
    expect(values).toEqual(['Updated', 'Updated']);
  });

  it('retries a previously missing company record instead of retaining a negative cache', () => {
    service.getPublicInfo('ar').subscribe(info => expect(info).toBeNull());
    http.expectOne(request => request.url === url).flush(null, { status: 404, statusText: 'Not Found' });
    let name = '';
    service.getPublicInfo('ar').subscribe(info => name = info!.companyName);
    http.expectOne(request => request.url === url).flush({ companyName: 'Published', logoUrl: '' });
    expect(name).toBe('Published');
  });
});
