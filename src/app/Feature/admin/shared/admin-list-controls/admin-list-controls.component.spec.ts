import { ComponentFixture, TestBed } from '@angular/core/testing';
import { appTestProviders } from '../../../../testing/test-providers';
import { AdminListControlsComponent } from './admin-list-controls.component';

describe('AdminListControlsComponent', () => {
  let fixture: ComponentFixture<AdminListControlsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [AdminListControlsComponent], providers: appTestProviders }).compileComponents();
    fixture = TestBed.createComponent(AdminListControlsComponent);
    fixture.detectChanges();
  });

  afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); });

  it('debounces search and emits the final trimmed query', () => {
    vi.useFakeTimers();
    const component = fixture.componentInstance;
    const emit = vi.spyOn(component.searchChange, 'emit').mockImplementation(() => {});
    component.onSearch('a');
    vi.advanceTimersByTime(100);
    component.onSearch('  apple  ');
    vi.advanceTimersByTime(300);
    expect(emit).toHaveBeenCalledExactlyOnceWith('apple');
  });
});
