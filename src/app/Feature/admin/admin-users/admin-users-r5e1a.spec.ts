import { Subject } from 'rxjs';
import { AdminUsersComponent } from './admin-users.component';
import { AdminUsersService } from '../../../shared/services/admin-users/admin-users.service';
import { LanguageService } from '../../../shared/services/language/language.service';
import { AdminUserManagementDto } from '../../../shared/models/admin/admin.models';

const user = (id: string): AdminUserManagementDto => ({id, version: "version-1", email: `${id}@example.invalid`, username: id, displayName: id, roleName: 'Admin', isActive: true, createdAtUtc: '2025-01-01T00:00:00Z'});

describe('admin user request and dialog identity', () => {
  let component: AdminUsersComponent;
  let lists: Subject<AdminUserManagementDto[]>[];
  let writes: Subject<AdminUserManagementDto>[];
  let deletes: Subject<void>[];
  let service: {getUsers: ReturnType<typeof vi.fn>; updateUser: ReturnType<typeof vi.fn>; createUser: ReturnType<typeof vi.fn>; deleteUser: ReturnType<typeof vi.fn>};
  const a = user('a'), b = user('b');
  beforeEach(() => {
    lists = []; writes = []; deletes = [];
    service = {
      getUsers: vi.fn(() => { const s = new Subject<AdminUserManagementDto[]>(); lists.push(s); return s; }),
      updateUser: vi.fn(() => { const s = new Subject<AdminUserManagementDto>(); writes.push(s); return s; }),
      createUser: vi.fn(() => { const s = new Subject<AdminUserManagementDto>(); writes.push(s); return s; }),
      deleteUser: vi.fn(() => { const s = new Subject<void>(); deletes.push(s); return s; }),
    };
    component = new AdminUsersComponent(service as unknown as AdminUsersService, {language:'en', t:(key:string)=>key} as LanguageService);
    vi.spyOn(window, 'confirm').mockReturnValue(true);
  });
  afterEach(() => vi.restoreAllMocks());
  it('does not close a different dialog on an earlier save completion', () => {
    component.openEditModal(a); component.saveUser(); component.closeModal(); component.openEditModal(b); component.form.displayName = 'new edit';
    writes[0].next(a); writes[0].complete();
    expect(component.showModal).toBe(true); expect(component.selectedUser?.id).toBe('b'); expect(component.form.displayName).toBe('new edit'); expect(service.getUsers).toHaveBeenCalledTimes(1);
  });
  it('preserves edits made after submission in the same dialog', () => {
    component.openEditModal(a); component.saveUser(); component.form.displayName = 'later edit'; writes[0].next(a); writes[0].complete();
    expect(component.showModal).toBe(true); expect(component.form.displayName).toBe('later edit');
  });
  it('prevents duplicate saves and conflicting same-account writes while permitting a different account', () => {
    component.openEditModal(a); component.saveUser(); component.saveUser(); component.toggleActive(a); component.deleteUser(a); component.toggleActive(b);
    expect(service.updateUser).toHaveBeenCalledTimes(2); expect(service.deleteUser).not.toHaveBeenCalled();
  });
  it('allows retry after failure and keeps the submitted dialog', () => {
    component.openEditModal(a); component.form.temporaryPassword = 'synthetic-placeholder'; component.saveUser(); writes[0].error({error:{message:'failed'}});
    expect(component.showModal).toBe(true); expect(component.form.temporaryPassword).toBeTruthy(); component.saveUser(); expect(service.updateUser).toHaveBeenCalledTimes(2);
  });
  it('clears password on close without clearing a later dialog on earlier completion', () => {
    component.openEditModal(a); component.form.temporaryPassword = 'synthetic-placeholder'; component.saveUser(); component.closeModal(); expect(component.form.temporaryPassword).toBeFalsy();
    component.openEditModal(b); component.form.temporaryPassword = 'synthetic-placeholder-2'; writes[0].next(a); writes[0].complete(); expect(component.form.temporaryPassword).toBe('synthetic-placeholder-2');
  });
  it('keeps the newest list result and ignores an older error', () => {
    component.loadUsers(); component.loadUsers(); lists[1].next([b]); lists[1].complete(); lists[0].next([a]); lists[0].complete();
    expect(component.users.map(x=>x.id)).toEqual(['b']);
    component.loadUsers(); component.loadUsers(); lists[3].next([b]); lists[3].complete(); lists[2].error({}); expect(component.errorMessage).toBe(''); expect(component.isLoading).toBe(false);
  });
  it('refreshes on successful toggle and delete', () => {
    component.toggleActive(a); writes[0].next(a); writes[0].complete(); component.deleteUser(b); deletes[0].next(); deletes[0].complete(); expect(service.getUsers).toHaveBeenCalledTimes(2);
  });
  it('blocks stale account snapshots until a fresh list and rejects old edit snapshots', () => {
    component.loadUsers(); lists[0].next([a, b]); lists[0].complete();
    component.openEditModal(a); component.closeModal(); component.toggleActive(a); writes[0].next({...a, isActive:false}); writes[0].complete();
    component.toggleActive(a); expect(service.updateUser).toHaveBeenCalledTimes(1);
    const changed = {...a, isActive:false}; lists[1].next([changed, b]); lists[1].complete();
    component.toggleActive(a); expect(service.updateUser).toHaveBeenCalledTimes(1);
    component.toggleActive(changed); expect(service.updateUser).toHaveBeenCalledTimes(2);
  });
  it('retains newer input after create and changes the subsequent save to an update', () => {
    component.openAddModal(); component.form = {displayName:'first', email:'new@example.invalid', username:'new', isActive:true, temporaryPassword:'synthetic-placeholder'};
    component.saveUser(); component.form.displayName = 'later edit'; const saved = user('new'); writes[0].next(saved); writes[0].complete();
    expect(component.showModal).toBe(true); expect(component.editMode).toBe(true); expect(component.form.displayName).toBe('later edit'); expect(component.form.temporaryPassword).toBeFalsy();
    lists[0].next([saved]); lists[0].complete(); component.saveUser(); expect(service.createUser).toHaveBeenCalledTimes(1); expect(service.updateUser).toHaveBeenCalledTimes(1);
  });
  it('keeps affected account blocked when a post-write refresh fails and permits retry of the refresh', () => {
    component.toggleActive(a); writes[0].next({...a,isActive:false}); writes[0].complete(); lists[0].error({});
    component.toggleActive(a); expect(service.updateUser).toHaveBeenCalledTimes(1);
    component.loadUsers(); lists[1].next([{...a,isActive:false}]); lists[1].complete(); expect(component.isAccountBlocked(a.id)).toBe(false);
  });
  it('preserves edits on conflict until the current version is reviewed', () => {
    component.openEditModal(a); component.form.displayName = 'unsaved'; component.form.temporaryPassword = 'synthetic-placeholder'; component.saveUser();
    writes[0].error({status:409}); const current = {...a, version:'version-2', displayName:'server'}; lists[0].next([current]); lists[0].complete();
    expect(component.form.displayName).toBe('unsaved'); expect(component.conflictUser).toEqual(current);
    component.acceptCurrentVersion(); expect(component.form.temporaryPassword).toBeUndefined(); component.saveUser();
    expect(service.updateUser).toHaveBeenLastCalledWith(a.id, expect.objectContaining({displayName:'unsaved'}), 'version-2');
  });
  it('does not let an older conflict fetch overwrite a newer list', () => {
    component.openEditModal(a); component.saveUser(); writes[0].error({status:409});
    component.loadUsers(); const newer = {...a, version:'newer'};
    lists[1].next([newer]); lists[1].complete();
    lists[0].next([{...a, version:'older'}]); lists[0].complete();
    expect(component.users[0].version).toBe('newer');
  });
  it('does not carry conflict details into a new add dialog', () => {
    component.openEditModal(a); component.saveUser(); writes[0].error({status:409});
    lists[0].next([{...a, version:'version-2'}]); lists[0].complete();
    expect(component.conflictUser?.id).toBe('a');
    component.closeModal(); component.openAddModal(); expect(component.conflictUser).toBeNull();
  });
  it('clears password and ignores pending work on destruction', () => {
    component.openEditModal(a); component.form.temporaryPassword = 'synthetic-placeholder'; component.saveUser();
    (component as unknown as {ngOnDestroy?: () => void}).ngOnDestroy?.(); expect(component.form.temporaryPassword).toBeFalsy(); writes[0].next(a); writes[0].complete(); expect(service.getUsers).not.toHaveBeenCalled();
  });
});
