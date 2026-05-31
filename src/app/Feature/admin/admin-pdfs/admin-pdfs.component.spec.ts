import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminPdfsComponent } from './admin-pdfs.component';
import { appTestProviders } from '../../../testing/test-providers';

describe('AdminPdfsComponent', () => {
  let component: AdminPdfsComponent;
  let fixture: ComponentFixture<AdminPdfsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminPdfsComponent],
      providers: appTestProviders,
    }).compileComponents();
    fixture = TestBed.createComponent(AdminPdfsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
