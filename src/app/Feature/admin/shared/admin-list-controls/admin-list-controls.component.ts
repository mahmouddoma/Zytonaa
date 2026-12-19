import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  Output,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { TranslatePipe } from '../../../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-admin-list-controls',
  standalone: true,
  imports: [FormsModule, TranslatePipe],
  template: `
    <div class="list-toolbar">
      <label class="list-search">
        <span class="visually-hidden">{{ 'adminSearchLabel' | tr }}</span>
        <i class="bi bi-search search-icon" aria-hidden="true"></i>
        <input
          type="search"
          [ngModel]="search"
          (ngModelChange)="onSearch($event)"
          [placeholder]="'adminSearchLabel' | tr"
        />
      </label>

      <div class="list-toolbar-actions">
        <ng-content></ng-content>
      </div>
    </div>

    @if (loading) {
      <p class="list-state" role="status">{{ 'loading' | tr }}</p>
    }
    @if (error) {
      <div role="alert" class="list-alert">
        <span>{{ 'loadErrorText' | tr }}</span>
        <button type="button" class="retry-btn" (click)="retry.emit()">
          {{ 'retry' | tr }}
        </button>
      </div>
    }
    @if (!loading && !error && itemCount === 0) {
      <p class="list-state">
        {{ (search.trim() ? 'adminSearchEmpty' : 'adminListEmpty') | tr }}
      </p>
    }
    @if (!loading && !error && totalPages > 1) {
      <nav class="list-pagination" [attr.aria-label]="label | tr">
        <button
          type="button"
          class="page-btn"
          (click)="pageChange.emit(page - 1)"
          [disabled]="page === 1"
        >
          {{ 'previous' | tr }}
        </button>
        <span class="page-info" aria-live="polite">{{ page }} / {{ totalPages }}</span>
        <button
          type="button"
          class="page-btn"
          (click)="pageChange.emit(page + 1)"
          [disabled]="page === totalPages"
        >
          {{ 'next' | tr }}
        </button>
      </nav>
    }
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  styles: [
    `
      .list-toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 10px 12px;
        margin-bottom: 14px;
      }
      .list-search {
        position: relative;
        flex: 1 1 260px;
        max-width: 360px;
        margin: 0;
        display: flex;
        align-items: center;
      }
      .search-icon {
        position: absolute;
        inset-inline-start: 12px;
        color: var(--admin-muted-soft, var(--zy-muted));
        font-size: 0.9rem;
        pointer-events: none;
      }
      .list-search input {
        width: 100%;
        min-height: 40px;
        padding: 0 12px;
        padding-inline-start: 36px;
        border: 1px solid var(--zy-border);
        border-radius: 9px;
        background: var(--zy-surface);
        color: var(--zy-input-text);
        font: inherit;
        font-size: 0.86rem;
      }
      .list-search input:focus {
        outline: none;
        border-color: var(--zy-primary);
        box-shadow: 0 0 0 3px color-mix(in srgb, var(--zy-primary) 20%, transparent);
      }
      .list-toolbar-actions {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      .list-toolbar-actions:empty {
        display: none;
      }
      .list-state {
        margin: 0 0 12px;
        padding: 18px 14px;
        border: 1px solid var(--zy-border);
        border-radius: 10px;
        background: var(--zy-surface);
        color: var(--zy-muted);
        font-size: 0.88rem;
        font-weight: 600;
      }
      .list-alert {
        margin-bottom: 12px;
        padding: 10px 14px;
        border-radius: 10px;
        background: rgba(231, 76, 60, 0.14);
        border: 1px solid rgba(231, 76, 60, 0.42);
        color: var(--zy-heading);
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 10px;
        font-size: 0.86rem;
        font-weight: 600;
      }
      .retry-btn,
      .page-btn {
        min-height: 36px;
        padding: 0 12px;
        border-radius: 8px;
        border: 1px solid var(--zy-border);
        background: var(--zy-surface-2);
        color: var(--zy-heading);
        font: inherit;
        font-size: 0.82rem;
        font-weight: 700;
        cursor: pointer;
      }
      .retry-btn:hover,
      .page-btn:hover:not(:disabled) {
        border-color: var(--zy-primary);
      }
      .page-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .list-pagination {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 10px;
        margin-bottom: 12px;
      }
      .page-info {
        color: var(--zy-muted);
        font-size: 0.82rem;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
      }
      @media (max-width: 575.98px) {
        .list-toolbar {
          align-items: stretch;
        }
        .list-search {
          max-width: none;
          flex-basis: 100%;
        }
        .list-toolbar-actions {
          width: 100%;
        }
        .list-toolbar-actions ::ng-deep > * {
          flex: 1 1 100%;
        }
      }
    `,
  ],
})
export class AdminListControlsComponent implements OnDestroy {
  @Input() loading = false;
  @Input() error = false;
  @Input() itemCount = 0;
  @Input() page = 1;
  @Input() totalPages = 1;
  @Input() label = '';
  @Output() searchChange = new EventEmitter<string>();
  @Output() pageChange = new EventEmitter<number>();
  @Output() retry = new EventEmitter<void>();
  search = '';
  private readonly changes = new Subject<string>();
  private readonly destroy = new Subject<void>();
  constructor() {
    this.changes
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy))
      .subscribe((value) => this.searchChange.emit(value.trim()));
  }
  onSearch(value: string): void {
    this.search = value;
    this.changes.next(value);
  }
  ngOnDestroy(): void {
    this.destroy.next();
    this.destroy.complete();
  }
}
