
import {
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  OnInit,
  ChangeDetectionStrategy
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { HomeComponentComponent } from '../home-component/home-component.component';
import { AboutComponentComponent } from '../about-component/about-component.component';
import { ProductsComponentComponent } from '../products-component/products-component.component';
import { NewsComponentComponent } from '../news-component/news-component.component';
import { ContactComponentComponent } from '../contact-component/contact-component.component';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import {
  PUBLIC_SECTION_ORDER,
  PublicSectionId,
  SectionNavigationService,
} from '../../shared/services/navigation/section-navigation.service';

@Component({
  selector: 'app-public-landing',
  standalone: true,
  imports: [
    HomeComponentComponent,
    AboutComponentComponent,
    ProductsComponentComponent,
    NewsComponentComponent,
    ContactComponentComponent,
    TranslatePipe
],
  templateUrl: './public-landing.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './public-landing.component.css',
})
export class PublicLandingComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly destroy$ = new Subject<void>();
  private sectionObserver: IntersectionObserver | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private animationObserver: IntersectionObserver | null = null;
  private gsapContext: gsap.Context | null = null;
  private pendingSection: PublicSectionId | null = null;
  private scrollTimer: number | null = null;
  private resizeTimer: number | null = null;
  private viewReady = false;

  constructor(
    private route: ActivatedRoute,
    private hostRef: ElementRef<HTMLElement>,
    private sectionNav: SectionNavigationService,
    private ngZone: NgZone
  ) {}

  ngOnInit(): void {
    this.route.data.pipe(takeUntil(this.destroy$)).subscribe((data) => {
      const target = data['section'] as PublicSectionId | undefined;
      if (target) {
        this.scheduleScrollToSection(target, !this.viewReady);
      }
    });

    this.route.fragment.pipe(takeUntil(this.destroy$)).subscribe((fragment) => {
      if (
        fragment === 'home' ||
        fragment === 'about' ||
        fragment === 'products' ||
        fragment === 'news' ||
        fragment === 'contact'
      ) {
        this.scheduleScrollToSection(fragment, !this.viewReady);
      }
    });
  }

  ngAfterViewInit(): void {
    this.viewReady = true;

    this.ngZone.runOutsideAngular(() => {
      this.setupSectionObserver();
      this.setupGsapAnimations();
      this.setupResizeRefresh();
    });

    if (this.pendingSection && this.pendingSection !== 'home') {
      const target = this.pendingSection;
      this.pendingSection = null;
      this.scheduleScrollToSection(target, false);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.sectionObserver?.disconnect();
    this.resizeObserver?.disconnect();
    this.animationObserver?.disconnect();
    this.gsapContext?.revert();
    if (this.scrollTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.scrollTimer);
    }
    if (this.resizeTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.resizeTimer);
    }
  }

  private scheduleScrollToSection(section: PublicSectionId, initial: boolean): void {
    if (!this.viewReady) {
      this.pendingSection = section;
      this.sectionNav.setActiveSection(section);
      return;
    }

    if (typeof window === 'undefined') return;
    if (this.scrollTimer !== null) {
      window.clearTimeout(this.scrollTimer);
    }

    const delay = initial ? 120 : 40;
    this.scrollTimer = window.setTimeout(() => {
      this.sectionNav.scrollToSection(section);
      this.scrollTimer = null;
    }, delay);
  }

  private setupSectionObserver(): void {
    if (typeof IntersectionObserver === 'undefined' || typeof document === 'undefined') {
      return;
    }

    const ratios = new Map<PublicSectionId, number>();

    this.sectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id as PublicSectionId;
          if (!PUBLIC_SECTION_ORDER.includes(id)) continue;
          ratios.set(id, entry.isIntersecting ? entry.intersectionRatio : 0);
        }

        let bestId: PublicSectionId | null = null;
        let bestRatio = 0;

        for (const id of PUBLIC_SECTION_ORDER) {
          const ratio = ratios.get(id) ?? 0;
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }

        if (bestId && bestRatio > 0) {
          this.ngZone.run(() => this.sectionNav.setActiveSection(bestId!));
        }
      },
      {
        rootMargin: '-18% 0px -45% 0px',
        threshold: [0.05, 0.15, 0.3, 0.5],
      }
    );

    for (const id of PUBLIC_SECTION_ORDER) {
      const el = document.getElementById(id);
      if (el) this.sectionObserver.observe(el);
    }
  }

  private setupGsapAnimations(): void {
    if (typeof window === 'undefined') return;
    const prefersReducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (prefersReducedMotion) return;
    gsap.registerPlugin(ScrollTrigger);

    const root = this.hostRef.nativeElement;

    this.gsapContext = gsap.context(() => {
      const heroItems = root.querySelectorAll('.gsap-hero');
      if (heroItems.length > 0) {
        gsap.from(heroItems, {
          y: 26,
          opacity: 0,
          duration: 0.8,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      }

    }, root);

    const animateSection = (section: Element) => {
      this.gsapContext?.add(() => {
        const targets = section.querySelectorAll('.gsap-reveal');
        if (targets.length === 0) return;

        gsap.from(targets, {
          y: 28,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: section,
            start: 'top 82%',
            once: true,
          },
        });
      });
    };
    const revealSections = root.querySelectorAll('.landing-section');
    if (typeof IntersectionObserver === 'undefined') {
      revealSections.forEach(animateSection);
      return;
    }
    // Prepare each reveal before its existing 82% viewport trigger, avoiding computed
    // style/layout work for distant sections during the initial render.
    this.animationObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        this.animationObserver?.unobserve(entry.target);
        animateSection(entry.target);
      }
    }, { rootMargin: '0px 0px 50% 0px' });
    revealSections.forEach(section => this.animationObserver!.observe(section));
  }

  private setupResizeRefresh(): void {
    if (typeof ResizeObserver === 'undefined') return;
    this.resizeObserver = new ResizeObserver(() => {
      if (this.resizeTimer !== null) window.clearTimeout(this.resizeTimer);
      this.resizeTimer = window.setTimeout(() => {
        this.resizeTimer = null;
        ScrollTrigger.refresh();
      }, 200);
    });

    this.resizeObserver.observe(this.hostRef.nativeElement);
  }
}
