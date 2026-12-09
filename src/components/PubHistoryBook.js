import { PageFlip } from 'page-flip';
import { sound } from '../utils/audio.js';

const historyPages = [
  {
    "title": "НАША ИСТОРИЯ",
    "paragraphs": [
      "Эта книга о том, как появился ShrimpPub — место, которое стало <strong>домом для целого района</strong>. Мы — Димка и Ленка — мечтали об этом долгие годы, и вот как всё было."
    ]
  },
  {
    "title": "КУБОК АНГЛИИ",
    "paragraphs": [
      "Я был фанатом «Зенита» в его яркие времена, жил футболом и знал о нём всё. Однажды я увидел матч Кубка Англии между двумя скромными клубами — «Честерфилдом» и «Моркамбом». Камера крупно показала логотип команды гостей: Morecambe F.C. На щите красовалась <strong>дерзкая красная креветка</strong>."
    ]
  },
  {
    "title": "ОЗАРЕНИЕ",
    "paragraphs": [
      "«Вот оно!» — мелькнула идея. <strong>Честный английский паб, краны со свежим пивом и креветки на закуску!</strong>",
      "Так родилась мечта: сделать место по душе. Мы не торопились, но и не забывали о ней. И двадцать лет спустя мечта воплотилась — появился ShrimpPub."
    ]
  },
  {
    "title": "ПРЕДСКАЗАНИЕ",
    "paragraphs": [
      "Для открытия мы выбрали запоминающуюся дату: 20.02.2020 в 20:00.",
      "Перед стартом Ленка написала нумерологу: что нам сулит такая комбинация нулей и двоек на входе? И тот моментально ответил: «Да вы рехнулись, ребята! Будет очень и очень сложно. <strong>Но вы выживете</strong>».",
      "Тогда мы посмеялись. Мы ещё не знали, что нас ждёт…"
    ]
  },
  {
    "title": "ПЕРВЫЙ ВЕЧЕР",
    "paragraphs": [
      "К открытию мы были полностью готовы: ремонт сделан, краны подключены, кухня заряжена. Ничего особенного от первого дня мы не ждали — заведение новое, рекламы никакой не было. Но люди заходили, и паб потихоньку заполнялся. Вскоре сидели уже чуть ли не на барной стойке — и за столами, и у бара все места были заняты!",
      "Мы смотрели на лица гостей, на пиво в их стаканах, слушали тёплые разговоры и понимали: <strong>мы действительно нужны району</strong>."
    ]
  },
  {
    "title": "ЛОКДАУН",
    "paragraphs": [
      "Но не прошло и месяца, как начались предсказанные нумерологом сложности. В марте грянула пандемия коронавируса, и вскоре все рестораны и бары были закрыты. На несколько месяцев! Каждое пятое заведение не пережило локдаун, но <strong>нам удалось справиться</strong>. Как? Честно — не знаем. Если Дудь пригласит на интервью и спросит об этом, ответа мы не найдём."
    ]
  },
  {
    "title": "КРАСНЫЙ КОВЁР С «АВИТО»",
    "paragraphs": [
      "Когда локдаун закончился и пабы снова заработали, мы решили встретить наших гостей по-королевски. Купили на «Авито» <strong>красную ковровую дорожку</strong> и постелили её прямо на ступеньки: пускай каждый почувствует себя важным гостем!"
    ]
  },
  {
    "title": "СЕРДЦЕ РАЙОНА",
    "paragraphs": [
      "Сейчас многие называют ShrimpPub <strong>сердцем района</strong> — и мы гордимся этим. Это самое ценное признание, какое только можно получить!"
    ]
  },
  {
    "title": "ИСТОРИЯ НЕ ЗАКАНЧИВАЕТСЯ",
    "paragraphs": [
      "Мы вложили в ShrimpPub душу, чтобы он был тёплым, уютным и настоящим. И стал он таким <strong>во многом благодаря нашим гостям</strong>: они дарят нам футбольные шарфы (уже не сосчитать), картины и всё то, что делает паб уникальным.",
      "Спасибо вам, ребята, и всем, кто заходит к нам на пиво и креветки, приводит друзей и читает это прямо сейчас!"
    ]
  },
  {
    "paragraphs": [
      "Благодаря вашей искренней любви и поддержке мы пережили немало сложностей — и продолжаем работать уже семь лет.",
      "<strong>История не заканчивается.</strong>"
    ]
  }
];

export class PubHistoryBook {
  constructor(containerId) {
    this.container = typeof containerId === 'string' ? document.getElementById(containerId) : containerId;
    this.pageFlip = null;
    this.currentPage = 0;
    this.totalPages = historyPages.length + 2;
    this.initTimer = null;
    this.handleResize = null;
  }

  mount() {
    if (!this.container) return;
    this.destroy();
    this.render();
    this.initTimer = setTimeout(() => {
      this.initPageFlip();
    }, 60);
  }

  destroy() {
    if (this.initTimer) {
      clearTimeout(this.initTimer);
      this.initTimer = null;
    }
    if (this.handleResize) {
      window.removeEventListener('resize', this.handleResize);
      this.handleResize = null;
    }
    if (this.pageFlip) {
      try {
        this.pageFlip.destroy();
      } catch (e) {
        // Ignore teardown errors if DOM already cleared
      }
      this.pageFlip = null;
    }
  }

  render() {
    this.container.innerHTML = `
      <style>
        #pub-history-book-mount #st-flip-book,
        #pub-history-book-mount .st-flip-book {
          box-shadow: none !important;
          background: transparent !important;
        }
        #pub-history-book-mount .pub-book-page.cover-page-front {
          background-color: transparent !important;
          background: transparent !important;
          overflow: visible !important;
        }
        #pub-history-book-mount .pub-book-page.cover-page-back {
          background-color: #2b120e !important;
          box-shadow: 0 18px 38px rgba(0, 0, 0, 0.38);
        }
        #pub-history-book-mount .pub-book-page.paper-page,
        #pub-history-book-mount .pub-book-page.inside-cover-page {
          background: #f7f2e7 url('./kraft_paper.webp') center/cover no-repeat !important;
          box-shadow: inset 0 0 28px rgba(82, 48, 22, 0.08), 0 10px 28px rgba(0, 0, 0, 0.16);
          color: #120a05 !important;
        }
      </style>

      <div class="pub-book-wrapper w-full max-w-5xl mx-auto select-none py-2 sm:py-5">
        
        <!-- Controls & Status Bar -->
        <div class="flex items-center justify-between flex-wrap gap-3 mb-3 px-2">
          <div class="flex items-center gap-2 font-mono-tech">
            <button 
              id="book-btn-prev" 
              type="button"
              class="px-3.5 py-1.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 border border-neutral-300 text-xs font-bold text-neutral-800 transition-colors cursor-pointer shadow-sm disabled:opacity-40 disabled:cursor-not-allowed"
              title="Предыдущая страница"
            >
              ← Назад
            </button>

            <span id="book-page-counter" class="px-3.5 py-1 rounded-xl bg-black text-white text-xs font-bold tracking-wider">
              Обложка
            </span>

            <button 
              id="book-btn-next" 
              type="button"
              class="px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition-colors cursor-pointer shadow-sm disabled:opacity-40 disabled:cursor-not-allowed"
              title="Следующая страница"
            >
              Вперед →
            </button>
          </div>
        </div>

        <!-- Book Stage Container -->
        <div class="book-flip-container relative w-full flex items-center justify-center min-h-[420px] sm:min-h-[540px] py-2">
          
          <!-- StPageFlip Host: transparent wrapper, zero rectangle box shadow, smooth horizontal centering -->
          <div 
            id="st-flip-book" 
            class="st-flip-book"
            style="box-shadow: none !important; background: transparent !important; transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1); will-change: transform;"
          >

            <!-- PAGE 0: FRONT COVER (HARD) — Pure transparent cutout cover image, ZERO overlays -->
            <div class="pub-book-page cover-page cover-page-front bg-transparent cursor-pointer" data-density="hard">
              <img src="./book_cover.png" alt="Обложка книги ShrimpPub" class="w-full h-full object-contain pointer-events-none select-none drop-shadow-[0_18px_38px_rgba(0,0,0,0.45)]" />
            </div>

            ${historyPages.map(({ title, paragraphs }, index) => `
              <div class="pub-book-page paper-page cursor-pointer @container" data-density="soft">
                <div class="w-full h-full flex flex-col gap-2 p-3 @min-[330px]:gap-3 @min-[330px]:p-4 @min-[410px]:p-6">
                  <div class="pb-2 border-b border-amber-950/25 text-[11px] font-mono-tech font-bold tracking-wider">ЛЕТОПИСЬ ПАБА</div>
                  <div class="min-h-0 flex-1">
                    ${title ? `<h4 class="mb-2 text-base @min-[330px]:text-xl @min-[410px]:mb-4 font-black font-unbounded leading-tight">${title}</h4>` : ''}
                    <div class="space-y-2 @min-[410px]:space-y-3 font-serif leading-snug text-[15px] @min-[300px]:text-base @min-[330px]:text-lg @min-[410px]:text-xl [&_strong]:text-red-900">
                      ${paragraphs.map((paragraph) => `<p>${paragraph}</p>`).join('')}
                    </div>
                    ${index === 0 ? `
                      <div class="mt-4 p-3 @min-[330px]:p-4 rounded-lg bg-amber-900/8 border border-amber-900/25 border-l-4 border-l-red-800 font-serif text-base @min-[330px]:text-lg @min-[410px]:text-xl leading-snug space-y-1">
                        <div>Открытие<br><strong class="text-lg @min-[410px]:text-2xl text-red-900">20.02.2020 в 20:00</strong></div>
                        <div>Санкт-Петербург, пр. Энгельса, 58А</div>
                        <div>Крафт, морепродукты и свои люди</div>
                      </div>
                    ` : ''}
                    ${index === historyPages.length - 1 ? `
                      <a href="#booking-deck" class="inline-flex mt-4 px-3 py-2 rounded-xl bg-red-700 hover:bg-red-800 text-white font-mono-tech font-bold text-xs">
                        Забронировать столик ↗
                      </a>
                    ` : ''}
                  </div>
                  <div class="pt-2 border-t border-amber-950/25 text-right text-[11px] font-mono-tech font-bold">с. ${index + 1}</div>
                </div>
              </div>
            `).join('')}

            <div class="pub-book-page cover-page cover-page-back cursor-pointer" data-density="hard">
              <div class="w-full h-full relative rounded-l-md" style="background: radial-gradient(circle at 45% 40%, #461d17 0%, #2b120e 65%, #190907 100%);">
                <div class="absolute inset-3.5 border border-amber-400/25 rounded-sm pointer-events-none"></div>
              </div>
            </div>


          </div>

        </div>

      </div>
    `;
  }

  initPageFlip() {
    const bookEl = this.container.querySelector('#st-flip-book');
    if (!bookEl) return;

    try {
      this.pageFlip = new PageFlip(bookEl, {
        width: 440,
        height: 765,
        size: 'stretch',
        minWidth: 260,
        maxWidth: 460,
        minHeight: 452,
        maxHeight: 800,
        autoSize: true,
        maxShadowOpacity: 0.45,
        showCover: true,
        mobileScrollSupport: false,
        clickEventForward: true,
        useMouseEvents: false,
        showPageCorners: false,
        drawShadow: true,
        flippingTime: 700,
        usePortrait: true,
        startPage: 0
      });

      const pages = bookEl.querySelectorAll('.pub-book-page');
      this.pageFlip.loadFromHTML(pages);
      this.totalPages = pages.length;
      this.currentPage = 0;

      // Apply initial centering immediately and also after StPageFlip finishes init
      this.applyBookTransform(0);
      this.updatePageCounter();

      this.pageFlip.on('init', () => {
        this.currentPage = this.pageFlip.getCurrentPageIndex();
        this.applyBookTransform(this.currentPage);
        this.updatePageCounter();
      });

      this.pageFlip.on('flip', (e) => {
        this.currentPage = e.data;
        this.applyBookTransform(this.currentPage);
        this.updatePageCounter();
      });

      this.pageFlip.on('changeOrientation', () => {
        this.applyBookTransform(this.currentPage);
        this.updatePageCounter();
      });

      this.handleResize = () => {
        this.applyBookTransform(this.currentPage);
        this.updatePageCounter();
      };
      window.addEventListener('resize', this.handleResize, { passive: true });

      // Tap-to-Turn interaction on the book container itself (cleanly ignoring links/buttons)
      bookEl.addEventListener('click', (e) => {
        if (!this.pageFlip) return;
        if (e.target.closest('a, button')) return;
        if (this.pageFlip.getState() === 'flipping') return;

        // On Page 0 (closed cover), clicking anywhere opens the book immediately
        if (this.currentPage === 0) {
          this.turnNext();
          return;
        }

        // On Page 11 (closed back cover), clicking goes back to the last spread
        if (this.currentPage >= this.totalPages - 1) {
          this.turnPrev();
          return;
        }

        const rect = bookEl.getBoundingClientRect();
        const isLandscape = this.pageFlip.getOrientation() === 'landscape';

        if (isLandscape) {
          if (e.clientX >= rect.left + rect.width / 2) {
            this.turnNext();
          } else {
            this.turnPrev();
          }
        } else {
          // Portrait mobile: left 30% turns prev, right 70% turns next
          if (e.clientX < rect.left + rect.width * 0.3) {
            this.turnPrev();
          } else {
            this.turnNext();
          }
        }
      });

      // Top bar Prev / Next controls
      const btnPrev = this.container.querySelector('#book-btn-prev');
      const btnNext = this.container.querySelector('#book-btn-next');

      if (btnNext) {
        btnNext.addEventListener('click', () => {
          this.turnNext();
        });
      }

      if (btnPrev) {
        btnPrev.addEventListener('click', () => {
          this.turnPrev();
        });
      }
    } catch (err) {
      console.error('Error initializing StPageFlip:', err);
    }
  }

  turnNext() {
    if (!this.pageFlip) return;
    if (this.pageFlip.getState() === 'flipping') return;
    if (this.currentPage >= this.totalPages - 1) return;

    sound.playClick();

    // Predict next target page so centering glides smoothly alongside the page flip
    const isLandscape = this.pageFlip.getOrientation() === 'landscape';
    if (isLandscape) {
      if (this.currentPage === 0) {
        this.applyBookTransform(1);
      } else if (this.currentPage >= this.totalPages - 3) {
        this.applyBookTransform(this.totalPages - 1);
      } else {
        this.applyBookTransform(this.currentPage + 2);
      }
    } else {
      this.applyBookTransform(this.currentPage + 1);
    }

    this.pageFlip.flipNext('top');
  }

  turnPrev() {
    if (!this.pageFlip) return;
    if (this.pageFlip.getState() === 'flipping') return;
    if (this.currentPage <= 0) return;

    sound.playClick();

    const isLandscape = this.pageFlip.getOrientation() === 'landscape';
    if (isLandscape) {
      if (this.currentPage <= 2) {
        this.applyBookTransform(0);
      } else if (this.currentPage >= this.totalPages - 1) {
        this.applyBookTransform(this.totalPages - 3);
      } else {
        this.applyBookTransform(this.currentPage - 2);
      }
    } else {
      this.applyBookTransform(this.currentPage - 1);
    }

    this.pageFlip.flipPrev('top');
  }

  applyBookTransform(pageIndex = this.currentPage) {
    const bookEl = this.container?.querySelector('#st-flip-book');
    if (!bookEl) return;

    const isLandscape = this.pageFlip ? this.pageFlip.getOrientation() === 'landscape' : false;
    if (!isLandscape) {
      bookEl.style.transform = 'translateX(0%)';
      return;
    }

    if (pageIndex <= 0) {
      bookEl.style.transform = 'translateX(-25%)';
    } else if (pageIndex >= this.totalPages - 1) {
      bookEl.style.transform = 'translateX(25%)';
    } else {
      bookEl.style.transform = 'translateX(0%)';
    }
  }

  updatePageCounter() {
    const counter = this.container?.querySelector('#book-page-counter');
    const btnPrev = this.container?.querySelector('#book-btn-prev');
    const btnNext = this.container?.querySelector('#book-btn-next');

    if (btnPrev) btnPrev.disabled = this.currentPage <= 0;
    if (btnNext) btnNext.disabled = this.currentPage >= this.totalPages - 1;

    if (!counter) return;

    if (this.currentPage === 0) {
      counter.textContent = 'Обложка';
    } else if (this.currentPage >= this.totalPages - 1) {
      counter.textContent = 'Конец книги';
    } else {
      const isLandscape = this.pageFlip ? this.pageFlip.getOrientation() === 'landscape' : false;
      if (isLandscape) {
        const spreadNum = Math.ceil(this.currentPage / 2);
        const totalSpreads = Math.floor((this.totalPages - 2) / 2);
        counter.textContent = `Разворот ${spreadNum} / ${totalSpreads}`;
      } else {
        counter.textContent = `Стр. ${this.currentPage} / ${this.totalPages - 2}`;
      }
    }
  }
}
