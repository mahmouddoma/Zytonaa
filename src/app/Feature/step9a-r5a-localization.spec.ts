import { BehaviorSubject, Subject, of, shareReplay } from 'rxjs';
import { vi } from 'vitest';
import { NavbarComponent } from './navbar/navbar.component';
import { FooterComponent } from './footer/footer.component';
import { AboutComponentComponent } from './about-component/about-component.component';
import { ContactComponentComponent } from './contact-component/contact-component.component';
import { MainInfoPublicDto } from '../shared/models/admin/admin.models';

type ComponentUnderTest = NavbarComponent | FooterComponent | AboutComponentComponent | ContactComponentComponent;
const record = (label: string) => ({ id: 'synthetic', companyName: label, purpose: label, addresses: [{ line1: label, isPrimary: true }], phones: [], logoUrl: '' } as MainInfoPublicDto);

describe.each(['navbar', 'footer', 'about', 'contact'] as const)('%s localized MainInfo', kind => {
  let changes: BehaviorSubject<string>;
  let language: { language: string; languageChanges$: BehaviorSubject<string>; t: () => string };
  let requests: { lang: string; response: Subject<MainInfoPublicDto | null> }[];
  let component: ComponentUnderTest;
  let getInfo: ReturnType<typeof vi.fn>;
  const current = () => component instanceof ContactComponentComponent ? component.info.address : component instanceof FooterComponent ? component.address : component.info?.companyName ?? '';
  const switchTo = (lang: string) => { language.language = lang; changes.next(lang); };
  function start(initial = 'ar') {
    changes = new BehaviorSubject(initial);
    language = { language: initial, languageChanges$: changes, t: () => '' };
    requests = [];
    getInfo = vi.fn((lang: string) => { const response = new Subject<MainInfoPublicDto | null>(); requests.push({lang, response}); return response; });
    const service = {getPublicInfo: getInfo};
    const nav = {activeSection$: new Subject(), scrollToSection: () => {}};
    if (kind === 'navbar') component = new NavbarComponent(service as any, nav as any, {} as any, {} as any, language as any);
    else if (kind === 'footer') component = new FooterComponent(service as any, language as any, nav as any);
    else if (kind === 'about') component = new AboutComponentComponent({} as any, {getPdfs: () => of([])} as any, service as any, language as any);
    else component = new ContactComponentComponent({} as any, service as any, language as any, {} as any);
    component.ngOnInit();
  }
  afterEach(() => component?.ngOnDestroy());

  it.each([['ar','en'], ['en','ar']])('keeps %s → %s after out-of-order responses', (first, last) => {
    start(first); switchTo(last);
    requests[1].response.next(record(last)); requests[0].response.next(record(first));
    expect(current()).toBe(last);
  });
  it('clears stale data while pending and after failure, then recovers', () => {
    start(); requests[0].response.next(record('ar')); expect(current()).toBe('ar');
    switchTo('en'); expect(current()).toBe('');
    requests[1].response.error(new Error('synthetic')); expect(current()).toBe('');
    switchTo('ar'); requests[2].response.next(record('recovered')); expect(current()).toBe('recovered');
  });
  it('keeps the last selection after rapid switches', () => {
    start(); switchTo('en'); switchTo('ar'); switchTo('en');
    requests[3].response.next(record('latest')); requests[2].response.next(record('old-ar'));
    requests[1].response.next(record('old-en')); requests[0].response.next(record('oldest'));
    expect(current()).toBe('latest');
  });
  it('ignores responses after destruction', () => {
    start(); component.ngOnDestroy(); requests[0].response.next(record('late'));
    expect(current()).toBe('');
  });
  it('does not publish an old shared in-flight request while another subscriber receives it', () => {
    start();
    const shared = new Subject<MainInfoPublicDto | null>();
    const cached = shared.pipe(shareReplay(1));
    let other = '';
    cached.subscribe(value => other = value?.companyName ?? '');
    getInfo.mockReturnValueOnce(cached); switchTo('en');
    switchTo('ar'); requests[1].response.next(record('current'));
    shared.next(record('older'));
    expect(other).toBe('older'); expect(current()).toBe('current');
  });
});

