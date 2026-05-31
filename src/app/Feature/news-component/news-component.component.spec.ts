import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NewsComponentComponent } from './news-component.component';
import { appTestProviders } from '../../testing/test-providers';

describe('NewsComponentComponent', () => {
  let component: NewsComponentComponent;
  let fixture: ComponentFixture<NewsComponentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NewsComponentComponent],
      providers: appTestProviders,
    }).compileComponents();

    fixture = TestBed.createComponent(NewsComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
