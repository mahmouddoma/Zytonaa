import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  LiveEditRecord,
  LiveEditType,
  LiveEditorService,
} from '../../../shared/services/live-editor/live-editor.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { logError } from '../../../shared/utils/logger';

@Component({
  selector: 'app-admin-page-content',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslatePipe],
  templateUrl: './admin-page-content.component.html',
  styleUrl: './admin-page-content.component.css',
})
export class AdminPageContentComponent implements OnInit {
  routes = ['/', '/about', '/products', '/news', '/contact'];
  selectedRoute = '/';
  records: LiveEditRecord[] = [];
  editingId: string | null = null;

  form = {
    route: '/',
    selector: '',
    type: 'text' as LiveEditType,
    label: '',
    value: '',
  };

  constructor(private liveEditorService: LiveEditorService) {}

  ngOnInit(): void {
    this.loadRecords();
  }

  loadRecords(): void {
    this.liveEditorService.getByRoute(this.selectedRoute).subscribe({
      next: (records) => (this.records = records),
      error: (err) => logError('Could not load page content records', err),
    });
    this.form.route = this.selectedRoute;
  }

  startCreate(): void {
    this.editingId = null;
    this.form = {
      route: this.selectedRoute,
      selector: '',
      type: 'text',
      label: '',
      value: '',
    };
  }

  startEdit(record: LiveEditRecord): void {
    this.editingId = record.id;
    this.form = {
      route: record.route,
      selector: record.selector,
      type: record.type,
      label: record.label,
      value: record.value,
    };
  }

  save(): void {
    if (!this.form.selector || !this.form.value) return;

    this.liveEditorService.save({
      id: this.editingId || undefined,
      route: this.form.route,
      selector: this.form.selector,
      type: this.form.type,
      label: this.form.label,
      value: this.form.value,
    }).subscribe({
      next: () => {
        this.selectedRoute = this.form.route;
        this.loadRecords();
        this.startCreate();
      },
      error: (err) => logError('Could not save page content record', err),
    });
  }

  delete(record: LiveEditRecord): void {
    this.liveEditorService.delete(record.id).subscribe({
      next: () => this.loadRecords(),
      error: (err) => logError('Could not delete page content record', err),
    });
  }
}
