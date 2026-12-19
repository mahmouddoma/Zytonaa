import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminPdfsComponent } from './admin-pdfs.component';
import { appTestProviders } from '../../../testing/test-providers';
import { PdfService } from '../../../shared/services/pdf/pdf.service';
import { of } from 'rxjs';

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

  it('submits the edited Arabic name instead of the stale loaded name', () => {
    const update = vi.spyOn(TestBed.inject(PdfService), 'updatePdf').mockReturnValue(of({ name: 'new', path: '' }));
    component.openEditModal({ id: 'pdf-1', name: 'old', nameAr: 'old', nameEn: 'English', path: '' });
    component.formData.name = 'new';
    component.savePdf();
    const payload = update.mock.calls[0][1];
    expect(payload.get('Name')).toBe('new');
    expect(payload.get('NameAr')).toBe('new');
    expect(payload.get('NameEn')).toBe('English');
  });
});
