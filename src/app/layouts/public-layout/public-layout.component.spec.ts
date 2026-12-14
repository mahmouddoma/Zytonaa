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

import { MainInfoPublicDto } from '../../shared/models/admin/admin.models';

describe('Public layout localized main info', () => {
  const arInfo = { facebookUrl: 'https://example.test/ar' } as MainInfoPublicDto;
  const enInfo = { facebookUrl: 'https://example.test/en' } as MainInfoPublicDto;
  let changes: BehaviorSubject<string>;
  let language: { language: string; languageChanges$: BehaviorSubject<string> };
  let requests: { lang: string; response: Subject<MainInfoPublicDto | null> }[];
  let component: PublicLayoutComponent;

  function start(initial: 'ar' | 'en') {
    changes = new BehaviorSubject<string>(initial);
    language = { language: initial, languageChanges$: changes };
    requests = [];
    const mainInfo = { getPublicInfo: vi.fn((lang: string) => {
      const response = new Subject<MainInfoPublicDto | null>();
      requests.push({ lang, response });
      return response;
    }) };
    TestBed.configureTestingModule({ providers: [
      { provide: LanguageService, useValue: language },
      { provide: MainInfoService, useValue: mainInfo },
      { provide: LiveEditorService, useValue: {} },
      { provide: Router, useValue: { events: new Subject() } },
    ] });
    component = TestBed.runInInjectionContext(() => new PublicLayoutComponent(
      TestBed.inject(LanguageService), TestBed.inject(MainInfoService), TestBed.inject(LiveEditorService), TestBed.inject(Router),
    ));
  }

  function switchTo(lang: 'ar' | 'en') {
    language.language = lang;
    changes.next(lang);
  }

  afterEach(() => component?.ngOnDestroy());

  it.each([['ar', arInfo], ['en', enInfo]] as const)('loads %s normally', (lang, info) => {
    start(lang);
    expect(requests[0].lang).toBe(lang);
    requests[0].response.next(info);
    expect(component.info).toEqual(info);
  });

  it.each([['ar', 'en', arInfo, enInfo], ['en', 'ar', enInfo, arInfo]] as const)(
    'keeps %s to %s selection when responses arrive out of order', (first, last, oldInfo, newInfo) => {
      start(first);
      switchTo(last);
      requests[1].response.next(newInfo);
      requests[0].response.next(oldInfo);
      expect(component.info).toEqual(newInfo);
    },
  );

  it('uses only the latest request after rapid repeated switches', () => {
    start('ar');
    switchTo('en'); switchTo('ar'); switchTo('en');
    requests[3].response.next(enInfo);
    requests[2].response.next(arInfo);
    requests[1].response.next(enInfo);
    requests[0].response.next(arInfo);
    expect(component.info).toEqual(enInfo);
  });

  it('does not publish a pending response after destruction', () => {
    start('ar');
    component.ngOnDestroy();
    requests[0].response.next(arInfo);
    expect(component.info).toBeNull();
  });

  it('does not display or publish stale information when the latest request fails', () => {
    start('ar');
    requests[0].response.next(arInfo);
    switchTo('en');
    expect(component.info).toBeNull();
    requests[1].response.error(new Error('offline'));
    requests[0].response.next(arInfo);
    expect(component.info).toBeNull();
    switchTo('ar');
    requests[2].response.next(arInfo);
    expect(component.info).toEqual(arInfo);
  });
});

