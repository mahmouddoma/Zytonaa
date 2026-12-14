import { TestBed } from '@angular/core/testing';
import { BehaviorSubject, Subject, of, shareReplay } from 'rxjs';
import { vi } from 'vitest';
import { HomeComponentComponent } from './home-component/home-component.component';
import { ProductsComponentComponent } from './products-component/products-component.component';
import { ProductService } from '../shared/services/product/product.service';
import { MainInfoService } from '../shared/services/main-info/main-info.service';
import { LanguageService } from '../shared/services/language/language.service';
import { SectionNavigationService } from '../shared/services/navigation/section-navigation.service';

const product = (name: string, id = name) => ({id, name, desc: name, img: 'image.png'} as any);
const page = (name: string) => ({items:[product(name)],page:1,pageSize:8,totalCount:1});

describe('R5C home hero language ordering', () => {
  let changes: BehaviorSubject<string>, lang: any, requests: Subject<any>[], component: HomeComponentComponent;
  const switchTo = (value:string) => {lang.language=value;changes.next(value);};
  function start(initial='ar', getProductsPage?: () => any) {
    changes=new BehaviorSubject(initial); lang={language:initial,languageChanges$:changes}; requests=[];
    const products={getProductsPage:getProductsPage || vi.fn(() => {const s=new Subject<any>(); requests.push(s);return s;})};
    component=new HomeComponentComponent({getCategories:()=>of([])} as any,products as any,lang,{} as any); component.ngOnInit();
  }
  afterEach(()=>component?.ngOnDestroy());
  it.each([['ar','en'],['en','ar']])('keeps %s to %s after out-of-order responses',(a,b)=>{
    start(a);switchTo(b);requests[1].next(page(b));requests[0].next(page(a));expect(component.stageProducts[0].name).toBe(b);
  });
  it('keeps the latest result after rapid switches',()=>{start();switchTo('en');switchTo('ar');switchTo('en');requests[3].next(page('latest'));requests[0].next(page('old'));requests[1].next(page('older'));requests[2].next(page('oldest'));expect(component.stageProducts[0].name).toBe('latest');});
  it('recovers from the latest request failure on the next language change',()=>{start();switchTo('en');requests[1].error(new Error('synthetic'));requests[0].next(page('stale'));expect(component.stageProducts).toEqual([]);switchTo('ar');requests[2].next(page('recovered'));expect(component.stageProducts[0].name).toBe('recovered');});
  it('does not publish after destruction',()=>{start();component.ngOnDestroy();requests[0].next(page('late'));expect(component.stageProducts).toEqual([]);});
  it('ignores an old shared in-flight response while another subscriber receives it',()=>{
    const shared=new Subject<any>(), cached=shared.pipe(shareReplay(1));let other='';cached.subscribe(x=>other=x.items[0].name);
    const current=new Subject<any>();let n=0;start('ar',()=>n++===0?cached:current);switchTo('en');current.next(page('en'));shared.next(page('ar'));
    expect(other).toBe('ar');expect(component.stageProducts[0].name).toBe('en');
  });
  it('requests the existing first page and eight items',()=>{const fn=vi.fn(()=>of(page('x')));start('ar',fn);expect(fn).toHaveBeenCalledWith(1,8);});
});

describe('R5C product detail cancellation',()=>{
  let changes:BehaviorSubject<string>,lang:any,requests:Subject<any>[],component:ProductsComponentComponent;
  const switchTo=(x:string)=>{lang.language=x;changes.next(x);};
  function start(initial='ar'){
    changes=new BehaviorSubject(initial);lang={language:initial,languageChanges$:changes,t:()=>''};requests=[];
    const service={getProductsPage:()=>of({items:[],totalCount:0}),getProductDetails:()=>{const s=new Subject<any>();requests.push(s);return s;}};
    component=new ProductsComponentComponent(service as any,{getPublicInfo:()=>of(null)} as any,lang,{} as any);component.ngOnInit();
  }
  afterEach(()=>component?.ngOnDestroy());
  it.each([['ar','en'],['en','ar']])('cancels %s detail when switching to %s',(a,b)=>{start(a);component.openDetails(product('old'));switchTo(b);requests[0].next(product('old'));expect(component.selectedProduct).toBeNull();expect(component.detailsLoading).toBe(false);});
  it('remains cleared after rapid switches',()=>{start();component.openDetails(product('old'));switchTo('en');switchTo('ar');switchTo('en');requests[0].next(product('old'));expect(component.selectedProduct).toBeNull();expect(component.detailsLoading).toBe(false);});
  it('keeps the latest of successive selections',()=>{start();component.openDetails(product('first'));component.openDetails(product('second'));requests[1].next(product('second'));requests[0].next(product('first'));expect(component.selectedProduct?.name).toBe('second');expect(component.detailsLoading).toBe(false);});
  it('stops publishing on destruction',()=>{start();component.openDetails(product('selected'));component.ngOnDestroy();requests[0].next(product('late'));expect(component.selectedProduct?.name).toBe('selected');});
  it('recovers from failure with a new selection',()=>{start();component.openDetails(product('first'));requests[0].error(new Error('synthetic'));expect(component.detailsLoading).toBe(false);component.openDetails(product('second'));requests[1].next(product('second'));expect(component.selectedProduct?.name).toBe('second');expect(component.detailsLoading).toBe(false);});
});

describe('R5C Bootstrap modal closing',()=>{
  it('invalidates pending details on the actual hide event without reopening',()=>{
    const changes=new BehaviorSubject('ar'), details=new Subject<any>();
    const lang={language:'ar',languageChanges$:changes,t:()=>'',translate:()=>''};
    TestBed.configureTestingModule({providers:[
      {provide:ProductService,useValue:{getProductsPage:()=>of({items:[],totalCount:0}),getProductDetails:()=>details}},
      {provide:MainInfoService,useValue:{getPublicInfo:()=>of(null)}},
      {provide:LanguageService,useValue:lang},
      {provide:SectionNavigationService,useValue:{scrollToSection:()=>{}}},
    ]});
    const fixture=TestBed.createComponent(ProductsComponentComponent);fixture.detectChanges();const c=fixture.componentInstance;
    c.openDetails(product('selected'));const modal=fixture.nativeElement.querySelector('#productDetailsModal') as HTMLElement;
    modal.dispatchEvent(new Event('hide.bs.modal',{bubbles:true}));details.next(product('late'));fixture.detectChanges();
    expect(c.selectedProduct?.name).toBe('selected');expect(c.detailsLoading).toBe(false);expect(modal.classList.contains('show')).toBe(false);
    fixture.destroy();
  });
});
