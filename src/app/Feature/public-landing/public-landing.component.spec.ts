import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PublicLandingComponent } from './public-landing.component';
import { appTestProviders } from '../../testing/test-providers';

describe('PublicLandingComponent', () => {
  let component: PublicLandingComponent;
  let fixture: ComponentFixture<PublicLandingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PublicLandingComponent],
      providers: appTestProviders,
    }).compileComponents();

    fixture = TestBed.createComponent(PublicLandingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create all single-page sections', () => {
    expect(component).toBeTruthy();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('#home')).toBeTruthy();
    expect(root.querySelector('#about')).toBeTruthy();
    expect(root.querySelector('#products')).toBeTruthy();
    expect(root.querySelector('#news')).toBeTruthy();
    expect(root.querySelector('#contact')).toBeTruthy();
  });
});
