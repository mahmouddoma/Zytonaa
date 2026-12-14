import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuditLogDto } from '../../../shared/models/admin/admin.models';
import { AdminAuditLogsService } from '../../../shared/services/audit-logs/admin-audit-logs.service';
import { LanguageService } from '../../../shared/services/language/language.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import {
  AuditLogView,
  buildAuditLogView,
} from './admin-audit-log.presenter';
import { logError } from '../../../shared/utils/logger';

@Component({
  selector: 'app-admin-audit-logs',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslatePipe],
  templateUrl: './admin-audit-logs.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './admin-audit-logs.component.css',
})
export class AdminAuditLogsComponent implements OnInit {
  logs: AuditLogView[] = [];
  selectedLog: AuditLogView | null = null;
  actionFilter = '';
  entityFilter = '';
  page = 1;
  pageSize = 50;
  totalCount = 0;
  isLoading = false;
  errorMessage = '';

  constructor(
    private auditLogsService: AdminAuditLogsService,
    private languageService: LanguageService
  ) {}

  t(key: string): string {
    return this.languageService.t(key);
  }

  ngOnInit(): void {
    this.loadLogs();
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.totalCount / this.pageSize));
  }

  loadLogs(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.auditLogsService
      .getLogs(this.page, this.pageSize, {
        action: this.actionFilter.trim(),
        entityName: this.entityFilter.trim(),
      })
      .subscribe({
        next: (result) => {
          this.logs = result.items.map((log) =>
            buildAuditLogView(log, this.languageService.language)
          );
          this.totalCount = result.totalCount;
          this.isLoading = false;
        },
        error: (err) => {
          logError('Could not load audit logs', err);
          this.errorMessage =
            err?.error?.message || err?.error || this.t('adminCouldNotLoadAuditLogs');
          this.isLoading = false;
        },
      });
  }

  applyFilter(): void {
    this.page = 1;
    this.loadLogs();
  }

  clearFilters(): void {
    this.actionFilter = '';
    this.entityFilter = '';
    this.applyFilter();
  }

  openLog(log: AuditLogView): void {
    this.selectedLog = log;
  }

  closeLog(): void {
    this.selectedLog = null;
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages || page === this.page) return;
    this.page = page;
    this.loadLogs();
  }
}
