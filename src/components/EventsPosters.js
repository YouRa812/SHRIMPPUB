import { activeEvents, passedEvents } from '../data/eventsData.js';
import { sound } from '../utils/audio.js';

const SWIPE_THRESHOLD_PX = 42;

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export class EventsPosters {
  constructor(containerId, options = {}) {
    this.container = typeof containerId === 'string' ? document.getElementById(containerId) : containerId;
    this.options = options;
    this.slides = this.buildSlides();
    this.currentIndex = 0;
    this.abortController = null;
  }

  buildSlides() {
    return passedEvents;
  }

  mount() {
    if (!this.container) return;
    this.destroy();
    this.abortController = new AbortController();
    this.slides = this.buildSlides();
    this.currentIndex = 0;

    this.render();
    this.attachEvents();
    this.updateUI({ immediate: true });
  }

  destroy() {
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
  }

  renderSlide(slide, idx) {
    return `
      <div class="event-slide w-full shrink-0 flex items-center justify-center" data-slide-index="${idx}" data-slide-type="passed">
        <div
          class="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden"
          style="aspect-ratio: ${slide.width} / ${slide.height};"
        >
          <img
            src="./${escapeHtml(slide.image)}"
            alt="${escapeHtml(slide.alt || slide.title)}"
            width="${slide.width}"
            height="${slide.height}"
            loading="lazy"
            decoding="async"
            draggable="false"
            class="w-full h-full object-cover block select-none pointer-events-none"
          />

        </div>
      </div>
    `;
  }

  render() {
    const upcomingHtml = activeEvents.length ? `
      <div class="grid gap-4 ${activeEvents.length > 1 ? 'lg:grid-cols-2' : ''}">
          ${activeEvents.map((event) => `
            <article class="grid min-w-0 items-center gap-4 sm:gap-6 sm:grid-cols-[minmax(0,240px)_minmax(0,1fr)] rounded-2xl bg-neutral-950 p-4 sm:p-6 text-white border border-red-800/50">
              <img src="./${escapeHtml(event.image)}" alt="${escapeHtml(event.alt || event.title)}"
                width="${event.width}" height="${event.height}" loading="lazy" decoding="async"
                class="w-full max-w-[240px] mx-auto h-auto rounded-xl" />
              <div class="sm:order-first sm:col-start-2 sm:row-start-1">
                <p class="mb-2 text-xs font-mono-tech font-bold uppercase tracking-wider text-red-300">${escapeHtml(event.dateLabel)}</p>
                <h4 class="text-xl sm:text-2xl lg:text-3xl font-black font-unbounded">${escapeHtml(event.title)}</h4>
              </div>
            </article>
          `).join('')}
      </div>
    ` : `
      <div class="rounded-2xl bg-gradient-to-br from-neutral-950 to-red-950 p-4 sm:p-6 text-white border border-red-900/50">
        <div class="rounded-xl border border-dashed border-amber-300/40 px-4 py-5 sm:px-6 sm:py-7">
          <p class="font-unbounded text-base sm:text-xl font-black leading-snug text-amber-200">Следующий вечер ещё в работе</p>
          <p class="mt-2 text-xs sm:text-sm font-mono-tech leading-relaxed text-neutral-200">Как только назначим дату, афиша появится здесь.</p>
        </div>
      </div>
    `;
    const slidesHtml = this.slides.map((slide, idx) => this.renderSlide(slide, idx)).join('');
    const dotsHtml = this.slides
      .map((slide, idx) => `
        <button
          type="button"
          class="events-dot h-2 rounded-full transition-all duration-300 cursor-pointer"
          data-dot-index="${idx}"
          aria-label="Перейти к слайду ${idx + 1}"
        ></button>
      `)
      .join('');

    this.container.innerHTML = `
      <div class="w-full relative">
        <h2 class="mb-4 sm:mb-6 text-base sm:text-2xl lg:text-3xl font-black text-black uppercase tracking-tight font-unbounded">
          Афиша событий
        </h2>
        <section aria-labelledby="upcoming-events-heading" class="mb-6 sm:mb-10">
          <h3 id="upcoming-events-heading" class="mb-3 text-xs sm:text-sm font-mono-tech font-bold uppercase tracking-wider text-red-700">
            Ближайшие события
          </h3>
          ${upcomingHtml}
        </section>

        <section aria-labelledby="events-archive-heading">
        <div class="mb-4 sm:mb-6 rounded-2xl bg-red-50 border border-red-200 border-l-4 border-l-red-600 px-4 py-3 sm:px-5 sm:py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 id="events-archive-heading" class="text-xs sm:text-sm font-mono-tech font-bold uppercase tracking-wider text-red-800">Архив афиш</h3>
            <p class="mt-1 text-xs sm:text-sm font-unbounded font-bold leading-relaxed text-neutral-900">Эти вечера уже стали нашей историей</p>
          </div>

          <span
            id="events-status-pill"
            class="px-3 py-1 rounded-full text-[10px] sm:text-xs font-mono-tech font-bold uppercase tracking-wider border"
          ></span>
        </div>

        <!-- Centered Single-Poster Carousel -->
        <div
          id="events-carousel-region"
          class="w-full flex flex-col items-center outline-none"
          tabindex="0"
          aria-roledescription="carousel"
          aria-label="Архив афиш ShrimpPub"
        >
          <div class="w-full flex items-center justify-center gap-3 sm:gap-6">
            <!-- Desktop Left Arrow -->
            <button
              type="button"
              id="events-posters-prev"
              class="hidden sm:flex shrink-0 w-11 h-11 rounded-full bg-white hover:bg-black text-neutral-900 hover:text-white border border-black/15 items-center justify-center transition-all text-base font-bold shadow-md cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:text-neutral-900"
              aria-label="Предыдущий слайд"
            >
              ←
            </button>

            <!-- Viewport: ONE complete centered poster at a time -->
            <div
              id="events-posters-viewport"
              class="w-full max-w-[336px] sm:max-w-[406px] rounded-2xl sm:rounded-3xl overflow-hidden select-none"
              style="touch-action: pan-y;"
            >
              <div
                id="events-posters-track"
                class="flex transition-transform duration-500 ease-out will-change-transform"
                style="transform: translateX(0%);"
              >
                ${slidesHtml}
              </div>
            </div>

            <!-- Desktop Right Arrow -->
            <button
              type="button"
              id="events-posters-next"
              class="hidden sm:flex shrink-0 w-11 h-11 rounded-full bg-white hover:bg-black text-neutral-900 hover:text-white border border-black/15 items-center justify-center transition-all text-base font-bold shadow-md cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:text-neutral-900"
              aria-label="Следующий слайд"
            >
              →
            </button>
          </div>

          <!-- Bottom Controls: Mobile Arrows + Slide Dots + Step Indicator -->
          <div class="mt-2 sm:mt-3 flex items-center justify-center gap-2 sm:gap-4">
            <button
              type="button"
              id="events-posters-prev-mobile"
              class="sm:hidden w-9 h-9 rounded-full bg-neutral-100 hover:bg-black hover:text-white border border-black/15 text-neutral-900 flex items-center justify-center text-sm font-bold transition-colors shadow-sm cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
              aria-label="Предыдущий слайд"
            >
              ←
            </button>

            <div id="events-posters-dots" class="flex items-center gap-1.5 sm:gap-2">
              ${dotsHtml}
            </div>

            <span
              id="events-posters-counter"
              class="px-2.5 py-1 rounded-full bg-neutral-100 border border-black/10 text-neutral-800 font-mono-tech text-[11px] font-bold tracking-wider"
            ></span>

            <button
              type="button"
              id="events-posters-next-mobile"
              class="sm:hidden w-9 h-9 rounded-full bg-neutral-100 hover:bg-black hover:text-white border border-black/15 text-neutral-900 flex items-center justify-center text-sm font-bold transition-colors shadow-sm cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
              aria-label="Следующий слайд"
            >
              →
            </button>
          </div>
        </div>
        </section>
      </div>
    `;
  }

  goToSlide(targetIndex, { immediate = false } = {}) {
    const clamped = Math.max(0, Math.min(targetIndex, this.slides.length - 1));
    this.currentIndex = clamped;
    this.updateUI({ immediate });

  }

  updateUI({ immediate = false } = {}) {
    const track = this.container.querySelector('#events-posters-track');
    const counter = this.container.querySelector('#events-posters-counter');
    const statusPill = this.container.querySelector('#events-status-pill');
    const prevButtons = this.container.querySelectorAll('#events-posters-prev, #events-posters-prev-mobile');
    const nextButtons = this.container.querySelectorAll('#events-posters-next, #events-posters-next-mobile');
    const dots = this.container.querySelectorAll('.events-dot');

    if (track) {
      track.style.transition = immediate ? 'none' : '';
      track.style.transform = `translate3d(-${this.currentIndex * 100}%, 0, 0)`;
    }

    if (counter) {
      counter.textContent = `${String(this.currentIndex + 1).padStart(2, '0')} / ${String(this.slides.length).padStart(2, '0')}`;
    }

    const currentSlide = this.slides[this.currentIndex];
    if (statusPill && currentSlide) {
      statusPill.textContent = currentSlide.dateLabel || '';
      statusPill.hidden = !currentSlide.dateLabel;
    }

    const atStart = this.currentIndex <= 0;
    const atEnd = this.currentIndex >= this.slides.length - 1;
    prevButtons.forEach((btn) => {
      btn.disabled = atStart;
    });
    nextButtons.forEach((btn) => {
      btn.disabled = atEnd;
    });

    dots.forEach((dot, idx) => {
      const isSelected = idx === this.currentIndex;
      if (isSelected) {
        dot.className = 'events-dot h-2 w-6 rounded-full transition-all duration-300 cursor-pointer bg-neutral-900';
        dot.setAttribute('aria-current', 'true');
      } else {
        dot.className = 'events-dot h-2 w-2 rounded-full bg-neutral-300 hover:bg-neutral-500 transition-all duration-300 cursor-pointer';
        dot.removeAttribute('aria-current');
      }
    });
  }

  attachEvents() {
    const signal = this.abortController ? this.abortController.signal : undefined;
    const viewport = this.container.querySelector('#events-posters-viewport');
    const track = this.container.querySelector('#events-posters-track');
    const region = this.container.querySelector('#events-carousel-region');
    const prevButtons = this.container.querySelectorAll('#events-posters-prev, #events-posters-prev-mobile');
    const nextButtons = this.container.querySelectorAll('#events-posters-next, #events-posters-next-mobile');
    const dots = this.container.querySelectorAll('.events-dot');

    prevButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (this.currentIndex <= 0) return;
        sound.playClick();
        this.goToSlide(this.currentIndex - 1);
      }, { signal });
    });

    nextButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (this.currentIndex >= this.slides.length - 1) return;
        sound.playClick();
        this.goToSlide(this.currentIndex + 1);
      }, { signal });
    });

    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const target = Number(dot.dataset.dotIndex);
        if (Number.isNaN(target) || target === this.currentIndex) return;
        sound.playClick();
        this.goToSlide(target);
      }, { signal });
    });



    if (region) {
      region.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft' && this.currentIndex > 0) {
          e.preventDefault();
          sound.playClick();
          this.goToSlide(this.currentIndex - 1);
        } else if (e.key === 'ArrowRight' && this.currentIndex < this.slides.length - 1) {
          e.preventDefault();
          sound.playClick();
          this.goToSlide(this.currentIndex + 1);
        }
      }, { signal });
    }

    if (viewport && track) {
      let startX = 0;
      let startY = 0;
      let deltaX = 0;
      let tracking = false;
      let swipeMode = null; // null | 'horizontal' | 'vertical'

      const finishTouch = () => {
        if (!tracking) return;
        tracking = false;
        const wasHorizontal = swipeMode === 'horizontal';
        swipeMode = null;

        track.style.transition = '';
        if (wasHorizontal && Math.abs(deltaX) >= SWIPE_THRESHOLD_PX) {
          if (deltaX < 0 && this.currentIndex < this.slides.length - 1) {
            sound.playClick();
            this.currentIndex += 1;
          } else if (deltaX > 0 && this.currentIndex > 0) {
            sound.playClick();
            this.currentIndex -= 1;
          }
        }
        deltaX = 0;
        this.updateUI();
          };

      viewport.addEventListener('touchstart', (e) => {
        if (e.touches.length !== 1) return;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        deltaX = 0;
        tracking = true;
        swipeMode = null;
          }, { passive: true, signal });

      viewport.addEventListener('touchmove', (e) => {
        if (!tracking || e.touches.length !== 1) return;
        const dx = e.touches[0].clientX - startX;
        const dy = e.touches[0].clientY - startY;

        if (swipeMode === null) {
          if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
          swipeMode = Math.abs(dx) > Math.abs(dy) ? 'horizontal' : 'vertical';
        }

        if (swipeMode === 'vertical') return;

        e.preventDefault();
        deltaX = dx;
        // Subtle edge resistance on first/last slide
        const atEdge = (this.currentIndex === 0 && dx > 0) || (this.currentIndex === this.slides.length - 1 && dx < 0);
        const offsetPx = atEdge ? dx * 0.28 : dx;
        track.style.transition = 'none';
        track.style.transform = `translate3d(calc(-${this.currentIndex * 100}% + ${offsetPx}px), 0, 0)`;
      }, { passive: false, signal });

      viewport.addEventListener('touchend', finishTouch, { passive: true, signal });
      viewport.addEventListener('touchcancel', finishTouch, { passive: true, signal });
    }

  }
}
