import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminNewsComponent } from './admin-news.component';
import { appTestProviders } from '../../../testing/test-providers';

describe('AdminNewsComponent', () => {
  let component: AdminNewsComponent;
  let fixture: ComponentFixture<AdminNewsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminNewsComponent],
      providers: appTestProviders,
    }).compileComponents();
    fixture = TestBed.createComponent(AdminNewsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
