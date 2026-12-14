
import { Component, HostListener, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { AdminSidebarComponent } from '../admin-sidebar/admin-sidebar.component';
import { AdminTopbarComponent } from '../admin-topbar/admin-topbar.component';
import { TranslatePipe } from '../../../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    AdminSidebarComponent,
    AdminTopbarComponent,
    TranslatePipe
],
  templateUrl: './admin-layout.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './admin-layout.component.css',
})
export class AdminLayoutComponent implements OnInit, OnDestroy {
  isMobile = false;
  isSidebarOpen = true;
  isSidebarCollapsed = false;

  ngOnInit(): void {
    this.syncViewport();
  }

  ngOnDestroy(): void {
    this.setBodyScrollLock(false);
  }

  @HostListener('window:resize')
  onResize(): void {
    this.syncViewport();
  }

  toggleSidebar(): void {
    if (this.isMobile) {
      this.isSidebarOpen = !this.isSidebarOpen;
      this.syncBodyLock();
      return;
    }

    this.isSidebarCollapsed = !this.isSidebarCollapsed;
  }

  closeSidebar(): void {
    if (!this.isMobile) return;
    this.isSidebarOpen = false;
    this.syncBodyLock();
  }

  private syncViewport(): void {
    if (typeof window === 'undefined') return;

    const width = window.innerWidth;
    const wasMobile = this.isMobile;
    this.isMobile = width < 768;

    if (this.isMobile) {
      if (!wasMobile) {
        this.isSidebarOpen = false;
      }
    } else {
      this.isSidebarOpen = true;
      this.isSidebarCollapsed = width < 1200;
    }

    this.syncBodyLock();
  }

  private syncBodyLock(): void {
    this.setBodyScrollLock(this.isMobile && this.isSidebarOpen);
  }

  private setBodyScrollLock(locked: boolean): void {
    if (typeof document === 'undefined') return;
    document.body.style.overflow = locked ? 'hidden' : '';
  }
}
