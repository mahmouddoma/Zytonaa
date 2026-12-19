import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  NgZone,
  OnInit,
  ViewChild,
  ChangeDetectionStrategy,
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
import { toBackendAssetUrl } from '../../../shared/utils/api-url';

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
  statusKind: 'success' | 'error' | '' = '';

  // Responsive & interactive workspace states
  mobilePane: 'preview' | 'editor' | 'saved' = 'preview';
  inspectorTab: 'element' | 'saved' = 'element';
  interactionMode: 'select' | 'browse' = 'select';
  previewViewport: 'desktop' | 'tablet' | 'mobile' = 'desktop';
  isFrameLoading = true;
  isSaving = false;
  isUploading = false;

  private pointerStartX = 0;
  private pointerStartY = 0;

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

  get selectedImagePreview(): string {
    if (!this.selected || this.selected.type !== 'image' || !this.selected.value) return '';
    return toBackendAssetUrl(this.selected.value);
  }

  ngOnInit(): void {
    this.loadRouteEdits();
  }

  setMobilePane(pane: 'preview' | 'editor' | 'saved'): void {
    this.mobilePane = pane;
    if (pane === 'editor') this.inspectorTab = 'element';
    if (pane === 'saved') this.inspectorTab = 'saved';
  }

  setInspectorTab(tab: 'element' | 'saved'): void {
    this.inspectorTab = tab;
    this.mobilePane = tab === 'saved' ? 'saved' : 'editor';
  }

  setInteractionMode(mode: 'select' | 'browse'): void {
    this.interactionMode = mode;
    const doc = this.previewFrame?.nativeElement.contentDocument;
    if (doc) {
      doc.documentElement.classList.toggle('zytonaa-live-select-active', mode === 'select');
    }
  }

  setPreviewViewport(vp: 'desktop' | 'tablet' | 'mobile'): void {
    this.previewViewport = vp;
  }

  changeRoute(): void {
    if (!this.routes.some((route) => route.path === this.selectedRoute)) return;
    this.previewUrl = this.selectedRoute;
    this.safePreviewUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.previewUrl);
    this.selected = null;
    this.clearStatus();
    this.isFrameLoading = true;
    this.mobilePane = 'preview';
    this.loadRouteEdits();
  }

  reloadFrame(): void {
    const frame = this.previewFrame?.nativeElement;
    if (frame) {
      this.isFrameLoading = true;
      frame.src = this.previewUrl;
    }
  }

  clearSelection(): void {
    this.selected = null;
    this.clearStatus();
    const doc = this.previewFrame?.nativeElement.contentDocument;
    doc
      ?.querySelectorAll('.zytonaa-live-selected')
      .forEach((item) => item.classList.remove('zytonaa-live-selected'));
  }

  onFrameLoad(): void {
    this.isFrameLoading = false;
    const frame = this.previewFrame?.nativeElement;
    const doc = frame?.contentDocument;
    if (!doc) return;

    this.liveEditorService.applyToDocument(doc, this.selectedRoute);
    this.injectEditorStyles(doc);
    doc.documentElement.classList.toggle(
      'zytonaa-live-select-active',
      this.interactionMode === 'select'
    );

    // Track pointer start without preventing default so native touch scrolling works
    doc.addEventListener(
      'pointerdown',
      (event: PointerEvent) => {
        this.pointerStartX = event.clientX;
        this.pointerStartY = event.clientY;
      },
      true
    );

    doc.addEventListener(
      'click',
      (event: MouseEvent) => {
        if (this.interactionMode !== 'select') return;
        const dx = Math.abs(event.clientX - this.pointerStartX);
        const dy = Math.abs(event.clientY - this.pointerStartY);
        if (dx > 10 || dy > 10) return;
        this.handleFrameSelection(event);
      },
      true
    );
  }

  saveSelected(): void {
    if (!this.selected || this.isSaving) return;

    const existing = this.routeEdits.find(
      (edit) =>
        edit.selector === this.selected?.selector &&
        edit.language === this.languageService.language
    );

    this.isSaving = true;
    this.clearStatus();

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
          this.isSaving = false;
          this.applySelectedToFrame();
          this.setStatus(this.t('adminSaved'), 'success');
          this.loadRouteEdits();
        },
        error: (err) => {
          this.isSaving = false;
          this.setStatus(this.t('adminSaveFailed'), 'error');
          logError('Live edit save error:', err);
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
    this.inspectorTab = 'element';
    this.mobilePane = 'editor';
    this.clearStatus();

    const doc = this.previewFrame?.nativeElement.contentDocument;
    if (doc) {
      const element = this.querySelectorSafely(doc, record.selector);
      if (element) this.highlightElement(element);
    }
  }

  deleteRecord(record: LiveEditRecord): void {
    this.liveEditorService.delete(record.id).subscribe({
      next: () => {
        if (this.selected?.selector === record.selector) {
          this.selected = null;
        }
        this.setStatus(this.t('adminDeleted'), 'success');
        this.loadRouteEdits();
        this.reloadFrame();
      },
      error: (err) => {
        this.setStatus(this.t('adminSaveFailed'), 'error');
        logError('Live edit delete error:', err);
      },
    });
  }

  clearRoute(): void {
    if (!confirm(this.t('adminClearPage'))) return;

    this.liveEditorService.clearRoute(this.selectedRoute).subscribe({
      next: () => {
        this.selected = null;
        this.clearStatus();
        this.loadRouteEdits();
        this.reloadFrame();
      },
      error: (err) => {
        this.setStatus(this.t('adminSaveFailed'), 'error');
        logError('Live edit clear route error:', err);
      },
    });
  }

  onImageSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file || !this.selected) return;

    if (!isAllowedImageFile(file)) {
      this.setStatus(this.t('adminImageUploadError'), 'error');
      input.value = '';
      return;
    }

    this.isUploading = true;
    this.clearStatus();

    this.liveEditorService.uploadImage(file).subscribe({
      next: (url) => {
        this.zone.run(() => {
          this.isUploading = false;
          if (this.selected) {
            this.selected.value = url;
            this.cdr.detectChanges();
          }
          input.value = '';
        });
      },
      error: (err) => {
        this.zone.run(() => {
          this.isUploading = false;
          this.setStatus(this.t('adminImageUploadError'), 'error');
          input.value = '';
        });
        logError('Live editor image upload error:', err);
      },
    });
  }

  private setStatus(message: string, kind: 'success' | 'error'): void {
    this.statusMessage = message;
    this.statusKind = kind;
  }

  private clearStatus(): void {
    this.statusMessage = '';
    this.statusKind = '';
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
    const existing = this.routeEdits.find(
      (edit) => edit.selector === selector && edit.language === this.languageService.language
    );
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

    this.inspectorTab = 'element';
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      this.mobilePane = 'editor';
    }

    this.highlightElement(element);
    this.clearStatus();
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

    if (
      this.selected.type === 'image' &&
      this.isImageElement(element) &&
      isLiveEditImageSource(this.selected.value)
    ) {
      element.setAttribute('src', this.selected.value);
    } else if (this.selected.type === 'text' && isLiveEditTextTarget(element)) {
      element.textContent = this.selected.value;
    }
  }

  private injectEditorStyles(doc: Document): void {
    if (doc.getElementById('zytonaa-live-editor-style')) return;

    const style = doc.createElement('style');
    style.id = 'zytonaa-live-editor-style';
    style.textContent = `
      html.zytonaa-live-select-active img:hover,
      html.zytonaa-live-select-active h1:hover,
      html.zytonaa-live-select-active h2:hover,
      html.zytonaa-live-select-active h3:hover,
      html.zytonaa-live-select-active h4:hover,
      html.zytonaa-live-select-active h5:hover,
      html.zytonaa-live-select-active h6:hover,
      html.zytonaa-live-select-active p:hover,
      html.zytonaa-live-select-active span:hover,
      html.zytonaa-live-select-active a:hover,
      html.zytonaa-live-select-active button:hover,
      html.zytonaa-live-select-active li:hover,
      html.zytonaa-live-select-active label:hover {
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
