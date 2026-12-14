import { BehaviorSubject, Subject, of } from 'rxjs';
import { NewsComponentComponent } from './news-component/news-component.component';

describe('News detail localization', () => {
  it.each([['ar', 'en'], ['en', 'ar']])('does not publish a pending %s detail after switching to %s', (first, last) => {
    const changes = new BehaviorSubject(first);
    const language = { language: first, languageChanges$: changes };
    const details = new Subject<any>();
    const component = new NewsComponentComponent(
      { getNewsPage: () => of({ items: [], totalCount: 0 }), getNewsDetails: () => details } as any,
      language as any,
      {} as any
    );
    component.ngOnInit();
    component.openDetails({ id: '1', title: 'preview', content: 'preview', publishDate: '2026-01-01' } as any);
    language.language = last;
    changes.next(last);
    details.next({ id: '1', title: 'stale title', content: 'stale content', publishDate: '2026-01-01' });
    expect(component.selectedArticle?.title).not.toBe('stale title');
    expect(component.selectedArticle?.content).not.toBe('stale content');
    component.ngOnDestroy();
  });
});

import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { NewsService } from '../shared/services/news/news.service';
import { LanguageService } from '../shared/services/language/language.service';
import { SectionNavigationService } from '../shared/services/navigation/section-navigation.service';

const article = (title: string, id = title) => ({ id, title, content: title + ' content', publishDate: '2026-01-01' } as any);
describe('News lifecycle and list behavior', () => {
  let changes: BehaviorSubject<string>, language: any, requests: Subject<any>[], component: NewsComponentComponent;
  let getPage: ReturnType<typeof vi.fn>, scroll: ReturnType<typeof vi.fn>;
  function start() {
    changes = new BehaviorSubject('ar'); language = {language: 'ar', languageChanges$: changes}; requests = [];
    getPage = vi.fn(() => of({items: [article('older'), {...article('newer'), publishDate: '2026-02-01'}], totalCount: 13}));
    scroll = vi.fn();
    component = new NewsComponentComponent({getNewsPage: getPage, getNewsDetails: () => { const request = new Subject<any>(); requests.push(request); return request; }} as any, language, {scrollToSection: scroll} as any);
    component.ngOnInit();
  }
  function switchTo(value: string) { language.language = value; changes.next(value); }
  afterEach(() => component?.ngOnDestroy());
  it('clears rendered content and loading on rapid language changes', () => {
    start(); component.openDetails(article('rendered')); requests[0].next(article('rendered detail'));
    component.openDetails(article('pending')); expect(component.detailsLoading).toBe(true);
    switchTo('en'); switchTo('ar'); switchTo('en'); requests[1].next(article('stale'));
    expect(component.selectedArticle).toBeNull(); expect(component.detailsLoading).toBe(false);
  });
  it('clears an already rendered article on a language change', () => {
    start(); component.openDetails(article('old')); requests[0].next(article('old detail')); switchTo('en');
    expect(component.selectedArticle).toBeNull(); expect(component.detailsLoading).toBe(false);
  });
  it('retains only the latest selection including one without an id', () => {
    start(); component.openDetails(article('first')); component.openDetails(article('second'));
    requests[1].next(article('second detail')); requests[0].next(article('late')); expect(component.selectedArticle?.title).toBe('second detail'); expect(component.detailsLoading).toBe(false);
    component.openDetails(article('third')); component.openDetails(article('no id', '')); requests[2].next(article('late third'));
    expect(component.selectedArticle?.title).toBe('no id'); expect(component.detailsLoading).toBe(false);
  });
  it('recovers from a detail request failure', () => {
    start(); component.openDetails(article('first')); requests[0].error(new Error('synthetic'));
    expect(component.detailsLoading).toBe(false); expect(component.selectedArticle?.title).toBe('first');
    component.openDetails(article('second')); expect(component.detailsLoading).toBe(true); requests[1].next(article('recovered'));
    expect(component.selectedArticle?.title).toBe('recovered'); expect(component.detailsLoading).toBe(false);
  });
  it('does not publish after destruction', () => {
    start(); component.openDetails(article('selected')); component.ngOnDestroy(); requests[0].next(article('late'));
    expect(component.selectedArticle?.title).toBe('selected');
  });
  it('preserves list sorting, page size, pagination and language reload', () => {
    start(); expect(getPage).toHaveBeenCalledWith(1, 6); expect(component.featuredArticle?.title).toBe('newer'); expect(component.regularArticles.map(x => x.title)).toEqual(['older']);
    expect(component.totalPages).toBe(3); component.goToPage(2); expect(getPage).toHaveBeenLastCalledWith(2, 6); expect(scroll).toHaveBeenCalledWith('news');
    component.goToPage(4); expect(component.page).toBe(2); switchTo('en'); expect(getPage).toHaveBeenLastCalledWith(2, 6);
  });
});

describe('News modal events', () => {
  it('cancels a pending detail when the modal hides and keeps it closed', () => {
    const changes = new BehaviorSubject('ar'), detail = new Subject<any>();
    TestBed.configureTestingModule({providers: [
      {provide: NewsService, useValue: {getNewsPage: () => of({items: [], totalCount: 0}), getNewsDetails: () => detail}},
      {provide: LanguageService, useValue: {language: 'ar', languageChanges$: changes, t: () => '', translate: () => ''}},
      {provide: SectionNavigationService, useValue: {scrollToSection: () => {}}},
    ]});
    const fixture = TestBed.createComponent(NewsComponentComponent); fixture.detectChanges();
    const modal = fixture.nativeElement.querySelector('#newsDetailsModal') as HTMLElement;
    fixture.componentInstance.openDetails(article('selected')); modal.dispatchEvent(new Event('hide.bs.modal', {bubbles: true})); detail.next(article('late')); fixture.detectChanges();
    expect(fixture.componentInstance.selectedArticle?.title).toBe('selected'); expect(fixture.componentInstance.detailsLoading).toBe(false); expect(modal.classList.contains('show')).toBe(false);
    fixture.destroy();
  });
});
