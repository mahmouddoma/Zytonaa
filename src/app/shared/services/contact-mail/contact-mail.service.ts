import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ContactMailService {
  private apiUrl = `${environment.apiUrl}/contact-messages`;

  constructor(private http: HttpClient) {}

  sendMessage(payload: {
    name: string;
    email?: string;
    phone?: string;
    subject?: string;
    message: string;
  }): Observable<any> {
    return this.http.post(this.apiUrl, payload);
  }
}
