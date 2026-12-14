import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  NgZone,
  OnInit,
  ViewChild,
  ChangeDetectionStrategy
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import {
  LiveEditRecord,
  LiveEditType,
  LiveEditorService,
} from '../../../shared/services/live-editor/live-editor.service';
import { LanguageService } from '../../../shared/services/language/language.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { isAllowedImageFile } from '../../../shared/utils/file-validation';
import { logError } from '../../../shared/utils/logger';
import { isLiveEditImageSource, isLiveEditTextTarget } from '../../../shared/utils/live-edit-security';

interface SelectedEditable {
  selector: string;
  label: string;
  type: LiveEditType;
  value: string;
}

@Component({
  selector: 'app-admin-live-editor',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslatePipe],
  templateUrl: './admin-live-editor.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './admin-live-editor.component.css',
})
export class AdminLiveEditorComponent implements OnInit {
  @ViewChild('previewFrame') previewFrame?: ElementRef<HTMLIFrameElement>;

  routes = [
    { labelKey: 'home', path: '/' },
    { labelKey: 'about', path: '/about' },
    { labelKey: 'products', path: '/products' },
    { labelKey: 'newsTitle', path: '/news' },
    { labelKey: 'contact', path: '/contact' },
  ];

  selectedRoute = '/';
  previewUrl = '/';
  safePreviewUrl: SafeResourceUrl;
  selected: SelectedEditable | null = null;
  routeEdits: LiveEditRecord[] = [];
  statusMessage = '';

  constructor(
    private liveEditorService: LiveEditorService,
    private sanitizer: DomSanitizer,
    private zone: NgZone,
    private cdr: ChangeDetectorRef,
    public languageService: LanguageService
  ) {
    this.safePreviewUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.previewUrl);
  }

  t(key: string): string {
    return this.languageService.t(key);
  }

  typeLabel(type: LiveEditType): string {
    return type === 'image' ? this.t('adminImage') : this.t('adminText');
  }

  ngOnInit(): void {
    this.loadRouteEdits();
  }

  changeRoute(): void {
    if (!this.routes.some(route => route.path === this.selectedRoute)) return;
    this.previewUrl = this.selectedRoute;
    this.safePreviewUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.previewUrl);
    this.selected = null;
    this.loadRouteEdits();
  }

  onFrameLoad(): void {
    const frame = this.previewFrame?.nativeElement;
    const doc = frame?.contentDocument;
    if (!doc) return;

    this.liveEditorService.applyToDocument(doc, this.selectedRoute);
    this.injectEditorStyles(doc);

    const selectionHandler = (event: Event) => this.handleFrameSelection(event);
    doc.addEventListener('pointerdown', selectionHandler, true);
    doc.addEventListener('click', selectionHandler, true);
  }

  saveSelected(): void {
    if (!this.selected) return;

    const existing = this.routeEdits.find(
      (edit) => edit.selector === this.selected?.selector && edit.language === this.languageService.language
    );

    this.liveEditorService
      .save({
        id: existing?.id,
        route: this.selectedRoute,
        selector: this.selected.selector,
        type: this.selected.type,
        value: this.selected.value,
        label: this.selected.label,
        language: this.languageService.language,
      })
      .subscribe({
        next: () => {
          this.applySelectedToFrame();
          this.loadRouteEdits();
          this.statusMessage = this.t('adminSaved');
        },
        error: (err) => {
          logError('Live edit save error:', err);
          this.statusMessage = this.t('adminSaveFailed');
        },
      });
  }

  editRecord(record: LiveEditRecord): void {
    this.selected = {
      selector: record.selector,
      label: record.label,
      type: record.type,
      value: record.value,
    };
  }

  deleteRecord(record: LiveEditRecord): void {
    this.liveEditorService.delete(record.id).subscribe({
      next: () => {
        this.loadRouteEdits();
        this.reloadFrame();
      },
      error: (err) => logError('Live edit delete error:', err),
    });
  }

  clearRoute(): void {
    if (!confirm(this.t('adminClearPage'))) return;

    this.liveEditorService.clearRoute(this.selectedRoute).subscribe({
      next: () => {
        this.loadRouteEdits();
        this.reloadFrame();
      },
      error: (err) => logError('Live edit clear route error:', err),
    });
  }

  onImageSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file || !this.selected) return;

    if (!isAllowedImageFile(file)) {
      this.statusMessage = this.t('adminImageUploadError');
      return;
    }

    this.liveEditorService.uploadImage(file).subscribe({
      next: (url) => {
        this.zone.run(() => {
          if (this.selected) {
            this.selected.value = url;
            this.cdr.detectChanges();
          }
        });
      },
      error: (err) => logError('Live editor image upload error:', err),
    });
  }

  private loadRouteEdits(): void {
    this.liveEditorService.getByRoute(this.selectedRoute).subscribe({
      next: (edits) => {
        this.routeEdits = edits;
        this.cdr.detectChanges();
      },
      error: (err) => logError('Live edits load error:', err),
    });
  }

  private selectElement(element: HTMLElement): void {
    const selector = this.getSelector(element);
    const existing = this.routeEdits.find((edit) => edit.selector === selector && edit.language === this.languageService.language);
    const isImage = this.isImageElement(element);

    this.selected = {
      selector,
      label: this.createLabel(element),
      type: isImage ? 'image' : 'text',
      value:
        existing?.value ??
        (isImage
          ? element.getAttribute('src') || ''
          : element.textContent?.trim() ?? ''),
    };

    this.highlightElement(element);
    this.statusMessage = '';
    this.cdr.detectChanges();
  }

  private handleFrameSelection(event: Event): void {
    const target = event.target;
    if (!this.isElementLike(target)) return;

    const editable = this.findEditableElement(target);
    if (!editable) return;

    event.preventDefault();
    event.stopPropagation();

    this.zone.run(() => {
      this.selectElement(editable);
      setTimeout(() => this.cdr.detectChanges());
    });
  }

  private findEditableElement(target: Element): HTMLElement | null {
    const element = target.closest('img, h1, h2, h3, h4, h5, h6, p, span, a, button, li, label');
    return element ? (element as HTMLElement) : null;
  }

  private applySelectedToFrame(): void {
    const doc = this.previewFrame?.nativeElement.contentDocument;
    if (!doc || !this.selected) return;

    const element = this.querySelectorSafely(doc, this.selected.selector);
    if (!element) return;

    if (this.selected.type === 'image' && this.isImageElement(element) && isLiveEditImageSource(this.selected.value)) {
      element.setAttribute('src', this.selected.value);
    } else if (this.selected.type === 'text' && isLiveEditTextTarget(element)) {
      element.textContent = this.selected.value;
    }
  }

  private reloadFrame(): void {
    const frame = this.previewFrame?.nativeElement;
    if (frame) {
      frame.src = this.previewUrl;
    }
  }

  private injectEditorStyles(doc: Document): void {
    if (doc.getElementById('zytonaa-live-editor-style')) return;

    const style = doc.createElement('style');
    style.id = 'zytonaa-live-editor-style';
    style.textContent = `
      img:hover, h1:hover, h2:hover, h3:hover, h4:hover, h5:hover, h6:hover,
      p:hover, span:hover, a:hover, button:hover, li:hover, label:hover {
        outline: 2px solid #f8a116 !important;
        outline-offset: 3px !important;
        cursor: pointer !important;
      }
      .zytonaa-live-selected {
        outline: 3px solid #2ea35f !important;
        outline-offset: 4px !important;
      }
    `;
    doc.head.appendChild(style);
  }

  private highlightElement(element: HTMLElement): void {
    const doc = element.ownerDocument;
    doc
      .querySelectorAll('.zytonaa-live-selected')
      .forEach((item) => item.classList.remove('zytonaa-live-selected'));
    element.classList.add('zytonaa-live-selected');
  }

  private getSelector(element: HTMLElement): string {
    const parts: string[] = [];
    let current: HTMLElement | null = element;

    while (current && current.tagName.toLowerCase() !== 'html') {
      const tag = current.tagName.toLowerCase();
      const parent: HTMLElement | null = current.parentElement;
      let part = tag;

      if (parent) {
        const children = Array.from(parent.children) as Element[];
        const sameTagSiblings = children.filter(
          (child: Element) => child.tagName.toLowerCase() === tag
        );
        const index = sameTagSiblings.indexOf(current) + 1;
        part += `:nth-of-type(${index})`;
      }

      parts.unshift(part);

      if (tag === 'app-root') break;
      current = parent;
    }

    return parts.join(' > ');
  }

  private createLabel(element: HTMLElement): string {
    if (this.isImageElement(element)) {
      return element.getAttribute('alt') || this.t('adminImage');
    }

    const text = element.textContent?.trim().replace(/\s+/g, ' ') || element.tagName;
    return text.length > 60 ? `${text.slice(0, 60)}...` : text;
  }

  private isElementLike(value: EventTarget | null): value is Element {
    return !!value && typeof (value as Element).closest === 'function';
  }

  private isImageElement(element: Element): boolean {
    return element.tagName.toLowerCase() === 'img';
  }

  private querySelectorSafely(doc: Document, selector: string): HTMLElement | null {
    try {
      return doc.querySelector(selector) as HTMLElement | null;
    } catch {
      return null;
    }
  }
}
