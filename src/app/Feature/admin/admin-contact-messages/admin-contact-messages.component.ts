import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, HostListener, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {
  ContactMessageDto,
  ContactMessageStatus,
} from '../../../shared/models/admin/admin.models';
import { AdminContactMessagesService } from '../../../shared/services/contact-messages/admin-contact-messages.service';
import { AdminDashboardService } from '../../../shared/services/dashboard/admin-dashboard.service';
import { LanguageService } from '../../../shared/services/language/language.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { logError } from '../../../shared/utils/logger';

@Component({
  selector: 'app-admin-contact-messages',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslatePipe],
  templateUrl: './admin-contact-messages.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './admin-contact-messages.component.css',
})
export class AdminContactMessagesComponent implements OnInit {
  readonly statuses: ContactMessageStatus[] = [
    'New',
    'Read',
    'Replied',
    'Archived',
  ];

  messages: ContactMessageDto[] = [];
  selectedMessage: ContactMessageDto | null = null;
  selectedStatus: ContactMessageStatus | '' = '';
  page = 1;
  pageSize = 50;
  totalCount = 0;
  isLoading = false;
  errorMessage = '';

  constructor(
    private messagesService: AdminContactMessagesService,
    private dashboardService: AdminDashboardService,
    private route: ActivatedRoute,
    private languageService: LanguageService
  ) {}

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.selectedMessage) {
      this.closeMessage();
    }
  }

  t(key: string): string {
    return this.languageService.t(key);
  }

  statusLabel(status: ContactMessageStatus): string {
    return this.t(`adminStatus${status}`);
  }

  ngOnInit(): void {
    const status = this.route.snapshot.queryParamMap.get('status') as ContactMessageStatus | null;
    if (status && this.statuses.includes(status)) this.selectedStatus = status;
    this.loadMessages();
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.totalCount / this.pageSize));
  }

  loadMessages(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.messagesService
      .getMessages(this.page, this.pageSize, this.selectedStatus)
      .subscribe({
        next: (result) => {
          this.messages = result.items;
          this.totalCount = result.totalCount;
          this.isLoading = false;
        },
        error: (err) => {
          logError('Could not load contact messages', err);
          this.errorMessage =
            err?.error?.message || err?.error || this.t('adminCouldNotLoadMessages');
          this.isLoading = false;
        },
      });
  }

  selectStatusFilter(status: ContactMessageStatus | ''): void {
    if (this.selectedStatus === status) return;
    this.selectedStatus = status;
    this.applyFilter();
  }

  applyFilter(): void {
    this.page = 1;
    this.loadMessages();
  }

  openMessage(message: ContactMessageDto): void {
    this.selectedMessage = message;
  }

  closeMessage(): void {
    this.selectedMessage = null;
  }

  setStatus(message: ContactMessageDto, status: ContactMessageStatus): void {
    if (message.status === status) return;
    const previousStatus = message.status;

    this.messagesService.setStatus(message.id, status).subscribe({
      next: (updated) => {
        if (previousStatus === 'New' && updated.status !== 'New') {
          this.dashboardService.adjustNewMessagesCount(-1);
        } else if (previousStatus !== 'New' && updated.status === 'New') {
          this.dashboardService.adjustNewMessagesCount(1);
        }

        this.messages = this.messages.map((item) =>
          item.id === updated.id ? updated : item
        );
        if (this.selectedMessage?.id === updated.id) {
          this.selectedMessage = updated;
        }
        if (this.selectedStatus && updated.status !== this.selectedStatus) {
          this.loadMessages();
        }
      },
      error: (err) => {
        logError('Could not update message status', err);
        this.errorMessage =
          err?.error?.message ||
          err?.error ||
          this.t('adminCouldNotUpdateMessageStatus');
      },
    });
  }

  deleteMessage(message: ContactMessageDto): void {
    if (!confirm(this.t('adminDeleteMessageConfirm').replace('{name}', message.name))) return;

    this.messagesService.deleteMessage(message.id).subscribe({
      next: () => {
        if (message.status === 'New') {
          this.dashboardService.adjustNewMessagesCount(-1);
        }
        this.messages = this.messages.filter((item) => item.id !== message.id);
        this.totalCount = Math.max(0, this.totalCount - 1);
        if (this.selectedMessage?.id === message.id) {
          this.selectedMessage = null;
        }
      },
      error: (err) => {
        logError('Could not delete contact message', err);
        this.errorMessage =
          err?.error?.message || err?.error || this.t('adminCouldNotDeleteMessage');
      },
    });
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages || page === this.page) return;
    this.page = page;
    this.loadMessages();
  }
}
