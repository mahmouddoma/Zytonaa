import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductsComponentComponent } from './products-component.component';
import { appTestProviders } from '../../testing/test-providers';

describe('ProductsComponentComponent', () => {
  let component: ProductsComponentComponent;
  let fixture: ComponentFixture<ProductsComponentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductsComponentComponent],
      providers: appTestProviders,
    }).compileComponents();

    fixture = TestBed.createComponent(ProductsComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
