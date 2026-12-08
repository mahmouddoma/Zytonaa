import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { appTestProviders } from '../../../../testing/test-providers';
import { AdminListControlsComponent } from './admin-list-controls.component';

describe('AdminListControlsComponent', () => {
  let fixture: ComponentFixture<AdminListControlsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [AdminListControlsComponent], providers: appTestProviders }).compileComponents();
    fixture = TestBed.createComponent(AdminListControlsComponent);
    fixture.detectChanges();
  });

  it('debounces search and emits the final trimmed query', fakeAsync(() => {
    const component = fixture.componentInstance;
    const emit = spyOn(component.searchChange, 'emit');
    component.onSearch('a');
    tick(100);
    component.onSearch('  apple  ');
    tick(300);
    expect(emit).toHaveBeenCalledOnceWith('apple');
  }));
});
