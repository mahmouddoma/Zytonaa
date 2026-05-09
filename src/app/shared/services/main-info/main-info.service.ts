import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { MainInfo } from '../../models/admin/admin.models';

@Injectable({
  providedIn: 'root',
})
export class MainInfoService {
  private apiUrl = `${environment.apiUrl}/Main`;
  private readonly STORAGE_KEY = 'zytonaa_main_info';

  constructor(private http: HttpClient) {}

  submitInfo(info: MainInfo): Observable<any> {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(
        this.STORAGE_KEY,
        JSON.stringify({
          ...info,
          logo: info.logo ? info.logo.name : null,
          updatedAt: new Date().toISOString(),
        })
      );
    }

    return of({ success: true });
  }
}
