import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { RouterModule } from '@angular/router';

import {
  ADMIN_NAV_GROUPS,
  AdminNavGroup,
  AdminNavItem,
} from '../admin-nav.config';
import { TranslatePipe } from '../../../../shared/pipes/translate.pipe';
import { AuthService } from '../../../../shared/services/auth/auth.service';

@Component({
  selector: 'app-admin-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslatePipe],
  templateUrl: './admin-sidebar.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './admin-sidebar.component.css',
})
export class AdminSidebarComponent {
  @Input() isOpen = true;
  @Input() isCollapsed = false;
  @Output() requestClose = new EventEmitter<void>();
  @Output() requestToggleCollapse = new EventEmitter<void>();

  readonly navGroups = ADMIN_NAV_GROUPS;

  constructor(private authService: AuthService) {}

  get visibleGroups(): AdminNavGroup[] {
    return this.navGroups
      .map((group) => ({
        ...group,
        items: group.items.filter((item) => this.canSeeItem(item)),
      }))
      .filter((group) => group.items.length > 0);
  }

  onNavItemClick(): void {
    this.requestClose.emit();
  }

  logout(): void {
    this.authService.logout();
  }

  trackGroup(_: number, group: AdminNavGroup): string {
    return group.labelKey;
  }

  trackItem(_: number, item: AdminNavItem): string {
    return item.route;
  }

  private canSeeItem(item: AdminNavItem): boolean {
    return !item.permission || this.authService.hasPermission(item.permission);
  }
}
