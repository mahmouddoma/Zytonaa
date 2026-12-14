import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { BehaviorSubject, Subject, of } from 'rxjs';
import { vi } from 'vitest';
import { PublicLayoutComponent } from './public-layout.component';
import { LanguageService } from '../../shared/services/language/language.service';
import { MainInfoService } from '../../shared/services/main-info/main-info.service';
import { LiveEditorService, LiveEditRecord } from '../../shared/services/live-editor/live-editor.service';

describe('Public Live Editor response reuse', () => {
  afterEach(() => vi.useRealTimers());

  it('fetches each section once, reuses responses for delayed DOM targets and cancels old language work', () => {
    vi.useFakeTimers();
    const languageChanges$ = new BehaviorSubject('ar');
    const language = { language: 'ar', languageChanges$ };
    const responses: Subject<LiveEditRecord[]>[] = [];
    const editor = {
      getPublicByRoute: vi.fn(() => { const response = new Subject<LiveEditRecord[]>(); responses.push(response); return response; }),
      applyRecords: vi.fn(),
    };
    TestBed.configureTestingModule({ providers: [
      { provide: LanguageService, useValue: language },
      { provide: MainInfoService, useValue: { getPublicInfo: () => of(null) } },
      { provide: LiveEditorService, useValue: editor },
      { provide: Router, useValue: { events: new Subject() } },
    ] });
    const component = TestBed.runInInjectionContext(() => new PublicLayoutComponent(
      TestBed.inject(LanguageService), TestBed.inject(MainInfoService), TestBed.inject(LiveEditorService), TestBed.inject(Router),
    ));
    expect(editor.getPublicByRoute).toHaveBeenCalledTimes(0);
    component.ngAfterViewInit();
    vi.advanceTimersByTime(0);
    expect(editor.getPublicByRoute).toHaveBeenCalledTimes(5);
    responses.forEach(response => response.next([]));
    vi.advanceTimersByTime(1100);
    expect(editor.getPublicByRoute).toHaveBeenCalledTimes(5);
    expect(editor.applyRecords).toHaveBeenCalledTimes(15);
    language.language = 'en';
    languageChanges$.next('en');
    vi.advanceTimersByTime(0);
    expect(editor.getPublicByRoute).toHaveBeenCalledTimes(10);
    responses.slice(0, 5).forEach(response => response.next([]));
    expect(editor.applyRecords).toHaveBeenCalledTimes(15);
    component.ngOnDestroy();
    responses.slice(5).forEach(response => response.next([]));
    vi.advanceTimersByTime(1100);
    expect(editor.applyRecords).toHaveBeenCalledTimes(15);
  });
});
