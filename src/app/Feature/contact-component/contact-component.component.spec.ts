import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContactComponentComponent } from './contact-component.component';
import { appTestProviders } from '../../testing/test-providers';

describe('ContactComponentComponent', () => {
  let component: ContactComponentComponent;
  let fixture: ComponentFixture<ContactComponentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContactComponentComponent],
      providers: appTestProviders,
    }).compileComponents();

    fixture = TestBed.createComponent(ContactComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
