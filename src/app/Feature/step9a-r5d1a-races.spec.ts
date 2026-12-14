import { BehaviorSubject, Subject, of } from 'rxjs';
import { vi } from 'vitest';
import { HomeComponentComponent } from './home-component/home-component.component';
import { AboutComponentComponent } from './about-component/about-component.component';
import { ProductsComponentComponent } from './products-component/products-component.component';
import { TestBed } from '@angular/core/testing';
import { CategoryService } from '../shared/services/category/category.service';
import { ProductService } from '../shared/services/product/product.service';
import { PdfService } from '../shared/services/pdf/pdf.service';
import { MainInfoService } from '../shared/services/main-info/main-info.service';
import { LanguageService } from '../shared/services/language/language.service';
import { SectionNavigationService } from '../shared/services/navigation/section-navigation.service';

describe('R5D1A race correctness', () => {
  it.each([['ar', 'en'], ['en', 'ar']])('invalidates %s category detail on %s', (first, next) => {
    const changes = new BehaviorSubject(first), language = {language: first, languageChanges$: changes}, detail = new Subject<any>();
    const c = new HomeComponentComponent({getCategories: () => of([]), getCategoryDetails: () => detail} as any, {getProductsPage: () => of({items: []})} as any, language as any, {} as any);
    c.ngOnInit(); c.openCategoryDetails({id:'1',name:'preview'} as any); language.language=next; changes.next(next); detail.next({id:'1',name:'stale'});
    expect(c.selectedCategory).toBeNull(); expect(c.categoryDetailsLoading).toBe(false); c.ngOnDestroy();
  });
  it('keeps the later id-less category selection', () => {
    const detail=new Subject<any>(),changes=new BehaviorSubject('ar');
    const c=new HomeComponentComponent({getCategories:()=>of([]),getCategoryDetails:()=>detail} as any,{getProductsPage:()=>of({items:[]})} as any,{language:'ar',languageChanges$:changes} as any,{} as any);
    c.ngOnInit(); c.openCategoryDetails({id:'1',name:'first'} as any); c.openCategoryDetails({name:'second'} as any); detail.next({id:'1',name:'stale'});
    expect(c.selectedCategory?.name).toBe('second'); expect(c.categoryDetailsLoading).toBe(false); c.ngOnDestroy();
  });
  it.each([['ar', 'en'], ['en', 'ar']])('clears a pending %s brochure when switching to %s', (first, next) => {
    const changes=new BehaviorSubject(first),language={language:first,languageChanges$:changes},detail=new Subject<any>();
    const c=new AboutComponentComponent({bypassSecurityTrustResourceUrl:(s:string)=>s} as any,{getPdfs:()=>of([]),getPdfDetails:()=>detail} as any,{getPublicInfo:()=>of(null)} as any,language as any);
    c.ngOnInit(); c.openPdf({id:'1',name:'old title',pdfPath:'assets/PDF/preview.pdf',image:''}); language.language=next; changes.next(next); detail.next({path:'assets/PDF/old.pdf'});
    expect(c.currentPdfName).toBe(''); expect(c.currentPdfPath).toBe(''); expect(c.currentPdfLoading).toBe(false); c.ngOnDestroy();
  });
  it('ignores a previous search result during the debounce interval', () => {
    vi.useFakeTimers(); try {
      const changes=new BehaviorSubject('ar'),requests:Subject<any>[]=[];
      const c=new ProductsComponentComponent({getProductsPage:()=>{const r=new Subject<any>();requests.push(r);return r;}} as any,{getPublicInfo:()=>of(null)} as any,{language:'ar',languageChanges$:changes} as any,{} as any);
      c.ngOnInit(); c.searchQuery='new query'; c.onSearchChange(); requests[0].next({items:[{name:'old result'}],totalCount:1});
      expect(c.products).toEqual([]); expect(requests).toHaveLength(1); c.ngOnDestroy();
    } finally {vi.useRealTimers();}
  });
});

describe('Bootstrap modal cancellation', () => {
  it('does not publish a category response after modal hide', () => {
    const detail=new Subject<any>(), changes=new BehaviorSubject('ar');
    TestBed.configureTestingModule({providers:[
      {provide:CategoryService,useValue:{getCategories:()=>of([]),getCategoryDetails:()=>detail}},
      {provide:ProductService,useValue:{getProductsPage:()=>of({items:[]})}},
      {provide:LanguageService,useValue:{language:'ar',languageChanges$:changes,t:()=>'',translate:()=>''}},
      {provide:SectionNavigationService,useValue:{scrollToSection:()=>{}}},
    ]});
    const fixture=TestBed.createComponent(HomeComponentComponent);fixture.detectChanges();const c=fixture.componentInstance;
    c.openCategoryDetails({id:'1',name:'preview'} as any);
    fixture.nativeElement.querySelector('#categoryDetailsModal').dispatchEvent(new Event('hide.bs.modal',{bubbles:true}));detail.next({id:'1',name:'late'});
    expect(c.selectedCategory?.name).toBe('preview');expect(c.categoryDetailsLoading).toBe(false);fixture.destroy();
  });
  it('does not publish a brochure response after modal hide', () => {
    const detail=new Subject<any>(),changes=new BehaviorSubject('ar');
    TestBed.configureTestingModule({providers:[
      {provide:PdfService,useValue:{getPdfs:()=>of([]),getPdfDetails:()=>detail}},
      {provide:MainInfoService,useValue:{getPublicInfo:()=>of(null)}},
      {provide:LanguageService,useValue:{language:'ar',languageChanges$:changes,t:()=>'',translate:()=>''}},
    ]});
    const fixture=TestBed.createComponent(AboutComponentComponent);fixture.detectChanges();const c=fixture.componentInstance;
    c.openPdf({id:'1',name:'preview',pdfPath:'assets/PDF/preview.pdf',image:''});
    fixture.nativeElement.querySelector('#pdfModal').dispatchEvent(new Event('hide.bs.modal',{bubbles:true}));detail.next({path:'assets/PDF/late.pdf'});
    expect(c.currentPdfPath).toBe('');expect(c.currentPdfLoading).toBe(false);fixture.destroy();
  });
});

describe('Category and brochure recovery', () => {
  it('keeps the latest category through rapid changes, failure, and destruction', () => {
    const changes=new BehaviorSubject('ar'), lang={language:'ar',languageChanges$:changes}, requests:Subject<any>[]=[],hero=vi.fn(()=>of({items:[]}));
    const c=new HomeComponentComponent({getCategories:()=>of([]),getCategoryDetails:()=>{const s=new Subject<any>();requests.push(s);return s;}} as any,{getProductsPage:hero} as any,lang as any,{} as any);c.ngOnInit();
    c.openCategoryDetails({id:'1',name:'one'} as any);c.openCategoryDetails({id:'2',name:'two'} as any);requests[0].next({name:'stale'});requests[1].error(new Error('synthetic'));
    expect(c.selectedCategory?.name).toBe('two');expect(c.categoryDetailsLoading).toBe(false);
    c.openCategoryDetails({id:'3',name:'three'} as any);requests[2].next({name:'recovered'});expect(c.selectedCategory?.name).toBe('recovered');
    lang.language='en';changes.next('en');lang.language='ar';changes.next('ar');expect(c.selectedCategory).toBeNull();expect(hero).toHaveBeenCalledTimes(3);
    c.openCategoryDetails({id:'4',name:'four'} as any);c.ngOnDestroy();requests[3].next({name:'late'});expect(c.selectedCategory?.name).toBe('four');
  });
  it('clears a rendered brochure, preserves allowed paths and recovers with missing IDs or failed detail', () => {
    const changes=new BehaviorSubject('ar'),lang={language:'ar',languageChanges$:changes},requests:Subject<any>[]=[],info=vi.fn(()=>of(null));
    const c=new AboutComponentComponent({bypassSecurityTrustResourceUrl:(s:string)=>s} as any,{getPdfs:()=>of([]),getPdfDetails:()=>{const s=new Subject<any>();requests.push(s);return s;}} as any,{getPublicInfo:info} as any,lang as any);c.ngOnInit();
    c.openPdf({id:'1',name:'one',pdfPath:'assets/PDF/one.pdf',image:''});c.openPdf({id:'2',name:'two',pdfPath:'assets/PDF/two.pdf',image:''});requests[0].next({path:'assets/PDF/old.pdf'});requests[1].error(new Error('synthetic'));
    expect(c.currentPdfPath).toContain('two.pdf');expect(c.currentPdfLoading).toBe(false);
    lang.language='en';changes.next('en');expect(c.currentPdfName).toBe('');expect(c.currentPdfUrl).toBeNull();expect(info).toHaveBeenCalledWith('en');
    c.openPdf({name:'local',pdfPath:'assets/PDF/local.pdf',image:''});expect(c.currentPdfPath).toContain('local.pdf');
    c.openPdf({name:'unsafe',pdfPath:'https://example.com/evil.pdf',image:''});expect(c.currentPdfError).toBe(true);expect(c.currentPdfUrl).toBeNull();
    c.openPdf({id:'3',name:'pending',pdfPath:'assets/PDF/ok.pdf',image:''});c.ngOnDestroy();requests[2].next({path:'assets/PDF/late.pdf'});expect(c.currentPdfPath).toBe('');
  });
});

describe('Product search scheduling', () => {
  it('debounces rapid effective changes, handles duplicates, language, pagination, retry and teardown', () => {
    vi.useFakeTimers();try {
      const changes=new BehaviorSubject('ar'),lang={language:'ar',languageChanges$:changes},requests:Subject<any>[]=[],args:any[]=[];
      const service={getProductsPage:(...a:any[])=>{args.push(a);const s=new Subject<any>();requests.push(s);return s;}};
      const c=new ProductsComponentComponent(service as any,{getPublicInfo:()=>of(null)} as any,lang as any,{scrollToSection:()=>{}} as any);c.ngOnInit();
      c.searchQuery=' a ';c.onSearchChange();vi.advanceTimersByTime(150);c.searchQuery='ab';c.onSearchChange();vi.advanceTimersByTime(299);expect(args).toHaveLength(1);
      vi.advanceTimersByTime(1);expect(args.at(-1)).toEqual([1,12,'ab']);requests[1].next({items:[{name:'new'}],totalCount:25});
      c.searchQuery=' ab ';c.onSearchChange();vi.advanceTimersByTime(300);expect(args).toHaveLength(2);
      c.goToPage(2);expect(args.at(-1)).toEqual([2,12,'ab']);c.searchQuery='';c.onSearchChange();expect(c.page).toBe(1);
      lang.language='en';changes.next('en');expect(args.at(-1)).toEqual([1,12,'']);const count=args.length;vi.advanceTimersByTime(300);expect(args).toHaveLength(count);
      requests.at(-1)!.error(new Error('synthetic'));expect(c.loadError).toBe(true);c.retry();expect(args.at(-1)).toEqual([1,12,'']);requests.at(-1)!.next({items:[{name:'recovered'}],totalCount:1});expect(c.loadError).toBe(false);
      c.searchQuery='later';c.onSearchChange();c.ngOnDestroy();vi.advanceTimersByTime(300);expect(args).toHaveLength(count+1);
    } finally {vi.useRealTimers();}
  });
});
