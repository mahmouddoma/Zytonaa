
import { Component, EventEmitter, Input, OnDestroy, Output, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { TranslatePipe } from '../../../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-admin-list-controls', standalone: true,
  imports: [FormsModule, TranslatePipe],
  template: `
    <label class="list-search"><span>{{ 'adminSearchLabel' | tr }}</span><input type="search" [ngModel]="search" (ngModelChange)="onSearch($event)" [placeholder]="'adminSearchLabel' | tr" /></label>
    @if (loading) {
      <p role="status">{{ 'loading' | tr }}</p>
    }
    @if (error) {
      <div role="alert" class="alert alert-danger">{{ 'loadErrorText' | tr }} <button type="button" class="btn btn-outline-danger btn-sm" (click)="retry.emit()">{{ 'retry' | tr }}</button></div>
    }
    @if (!loading && !error && itemCount === 0) {
      <p>{{ (search.trim() ? 'adminSearchEmpty' : 'adminListEmpty') | tr }}</p>
    }
    @if (!loading && !error && totalPages > 1) {
      <nav class="d-flex align-items-center gap-3 mb-3" [attr.aria-label]="label | tr">
        <button type="button" class="btn btn-outline-success" (click)="pageChange.emit(page - 1)" [disabled]="page === 1">{{ 'previous' | tr }}</button>
        <span aria-live="polite">{{ page }} / {{ totalPages }}</span>
        <button type="button" class="btn btn-outline-success" (click)="pageChange.emit(page + 1)" [disabled]="page === totalPages">{{ 'next' | tr }}</button>
      </nav>
    }`,
  changeDetection: ChangeDetectionStrategy.Eager,
  styles: [`.list-search{display:grid;gap:6px;max-width:360px;margin-bottom:18px;color:var(--zy-text)} .list-search input{min-height:44px;padding:8px 12px;border:1px solid var(--zy-border);border-radius:9px;background:var(--zy-input-bg);color:var(--zy-input-text);font:inherit} .list-search input:focus-visible{outline:2px solid #39a96b;outline-offset:2px}`],
})
export class AdminListControlsComponent implements OnDestroy {
  @Input() loading = false; @Input() error = false; @Input() itemCount = 0;
  @Input() page = 1; @Input() totalPages = 1; @Input() label = '';
  @Output() searchChange = new EventEmitter<string>(); @Output() pageChange = new EventEmitter<number>(); @Output() retry = new EventEmitter<void>();
  search = '';
  private readonly changes = new Subject<string>();
  private readonly destroy = new Subject<void>();
  constructor() { this.changes.pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy)).subscribe(value => this.searchChange.emit(value.trim())); }
  onSearch(value: string): void { this.search = value; this.changes.next(value); }
  ngOnDestroy(): void { this.destroy.next(); this.destroy.complete(); }
}
