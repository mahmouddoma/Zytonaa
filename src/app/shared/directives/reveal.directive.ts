import { Directive, ElementRef, OnDestroy, OnInit } from '@angular/core';

@Directive({ selector: '[appReveal]', standalone: true })
export class RevealDirective implements OnInit, OnDestroy {
  private observer?: IntersectionObserver;
  constructor(private host: ElementRef<HTMLElement>) {}
  ngOnInit(): void {
    const element = this.host.nativeElement;
    element.classList.add('reveal');
    if (typeof IntersectionObserver === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      element.classList.add('is-visible');
      return;
    }
    this.observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        element.classList.add('is-visible');
        this.observer?.disconnect();
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    this.observer.observe(element);
  }
  ngOnDestroy(): void { this.observer?.disconnect(); }
}
