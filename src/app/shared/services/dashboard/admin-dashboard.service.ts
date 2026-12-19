import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { DashboardOverviewDto } from '../../models/admin/admin.models';

@Injectable({ providedIn: 'root' })
export class AdminDashboardService {
  private readonly apiUrl = `${environment.apiUrl}/admin/dashboard/overview`;
  private readonly newMessagesCountSubject = new BehaviorSubject<number | null>(null);

  readonly newMessagesCount$ = this.newMessagesCountSubject.asObservable();

  constructor(private http: HttpClient) {}

  get currentNewMessagesCount(): number | null {
    return this.newMessagesCountSubject.value;
  }

  adjustNewMessagesCount(delta: number): void {
    const current = this.newMessagesCountSubject.value;
    if (current === null) return;
    this.newMessagesCountSubject.next(Math.max(0, current + delta));
  }

  getOverview(): Observable<DashboardOverviewDto> {
    return this.http.get<DashboardOverviewDto>(this.apiUrl).pipe(
      tap((overview) => {
        if (typeof overview?.newContactMessagesCount === 'number') {
          this.newMessagesCountSubject.next(overview.newContactMessagesCount);
        }
      })
    );
  }
}
