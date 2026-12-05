const SNAPSHOT_URL = new URL('./football.json', document.baseURI);
const DATA_URL = import.meta.env.VITE_FOOTBALL_DATA_URL || SNAPSHOT_URL.href;
const MORECAMBE_BADGE_URL = 'https://img.thesports.com/football/team/03770b48c47d5bbb0c02cc5130b25ece.png';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeImageUrl(url) {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  return trimmed.startsWith('https://') ? trimmed : '';
}

function getTeamMonogram(name) {
  const clean = String(name || '')
    .replace(/\b(F\.?C\.?|A\.?F\.?C\.?|Town|Athletic|United|City)\b/gi, '')
    .trim();
  const words = (clean || String(name || 'FC')).split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0] + (words[1][1] || '')).toUpperCase().slice(0, 3);
  }
  return (words[0] || 'FC').slice(0, 3).toUpperCase();
}

function isMorecambeName(name) {
  return String(name || '').toLowerCase().includes('morecambe');
}

function computeMatchOutcome(homeScore, awayScore, isMorecambeHome, isLive = false) {
  if (isLive) {
    return { result: 'LIVE', resultRu: 'Идёт матч' };
  }
  const our = isMorecambeHome ? homeScore : awayScore;
  const opp = isMorecambeHome ? awayScore : homeScore;
  if (our > opp) return { result: 'W', resultRu: 'Победа' };
  if (our < opp) return { result: 'L', resultRu: 'Поражение' };
  return { result: 'D', resultRu: 'Ничья' };
}

function formatRussianMatchDate(value, withTime = false) {
  return new Intl.DateTimeFormat('ru-RU', {
    timeZone: 'Europe/Moscow', day: 'numeric', month: 'short',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : { year: 'numeric' }),
  }).format(new Date(value));
}

async function loadSnapshot(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error('Football snapshot unavailable');
  const payload = await response.json();
  if (!Array.isArray(payload.matches) || payload.standings?.length !== 24 ||
      !Number.isFinite(Date.parse(payload.updatedAt))) throw new Error('Invalid football snapshot');
  return payload;
}

export class MorecambeTracker {
  constructor(containerId, options = {}) {
    this.container =
      typeof containerId === 'string' ? document.getElementById(containerId) : containerId;
    this.options = options;
    this.state = {
      loading: true,
      matches: [],
      nextMatch: null,
      updatedAt: null,
      standings: [],
    };
  }

  async mount() {
    if (!this.container) return;
    this.render();
    let payload;
    try {
      payload = await loadSnapshot(DATA_URL);
    } catch {
      if (DATA_URL !== SNAPSHOT_URL.href) {
        try { payload = await loadSnapshot(SNAPSHOT_URL); } catch { /* unavailable */ }
      }
    }
    this.state = {
      loading: false,
      matches: payload?.matches || [],
      standings: payload?.standings || [],
      nextMatch: Date.parse(payload?.nextMatch?.date) > Date.now() ? payload.nextMatch : null,
      updatedAt: payload?.updatedAt,
    };
    this.render();
    this.attachEvents();
  }

  renderStandings() {
    if (!this.state.standings.length) return this.state.loading ? '' :
      '<p class="mt-5 text-xs text-neutral-300">Турнирная таблица временно недоступна.</p>';

    const rows = this.state.standings.map((row) => `
      <tr class="border-t border-white/10 ${row.slug === 'morecambe' ? 'bg-red-950/60 font-bold text-red-200' : ''}">
        <td class="px-3 py-2">${escapeHtml(row.position)}</td>
        <th scope="row" class="px-3 py-2 text-left">${escapeHtml(row.team)}</th>
        <td class="px-3 py-2">${escapeHtml(row.played)}</td>
        <td class="hidden px-3 py-2 sm:table-cell">${escapeHtml(row.won)}</td>
        <td class="hidden px-3 py-2 sm:table-cell">${escapeHtml(row.drawn)}</td>
        <td class="hidden px-3 py-2 sm:table-cell">${escapeHtml(row.lost)}</td>
        <td class="hidden px-3 py-2 sm:table-cell">${escapeHtml(row.goalDifference)}</td>
        <td class="px-3 py-2 font-bold">${escapeHtml(row.points)}</td>
      </tr>
    `).join('');
    return `
      <section class="mt-6" aria-labelledby="morecambe-standings-title">
        <h3 id="morecambe-standings-title" class="text-sm sm:text-xl font-black font-unbounded">Турнирная таблица</h3>
        <p class="mt-1 text-xs text-neutral-400">
          National League North · Обновлено ${escapeHtml(formatRussianMatchDate(this.state.updatedAt, true))} МСК
        </p>
        <div class="mt-3 max-h-96 overflow-auto rounded-xl border border-white/10" data-lenis-prevent tabindex="0" role="region" aria-label="Таблица National League North">
          <table class="w-full text-center text-[11px] sm:text-xs tabular-nums">
            <thead class="sticky top-0 bg-neutral-900">
              <tr>
                <th scope="col" class="px-3 py-2">№</th>
                <th scope="col" class="px-3 py-2 text-left">Команда</th>
                <th scope="col" class="px-3 py-2">Игры</th>
                <th scope="col" class="hidden px-3 py-2 sm:table-cell" title="Победы">В</th>
                <th scope="col" class="hidden px-3 py-2 sm:table-cell" title="Ничьи">Н</th>
                <th scope="col" class="hidden px-3 py-2 sm:table-cell" title="Поражения">П</th>
                <th scope="col" class="hidden px-3 py-2 sm:table-cell">Разница</th>
                <th scope="col" class="px-3 py-2">Очки</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </section>
    `;
  }

  getOutcomeTheme(match) {
    if (match.isLive) {
      return {
        border: 'border-red-500/70 hover:border-red-400',
        glow: 'from-red-600/20 via-transparent to-transparent',
        badgeClass: 'bg-red-600 text-white border-red-400 animate-pulse',
        badgeText: '● LIVE',
      };
    }
    if (match.result === 'W') {
      return {
        border: 'border-emerald-500/40 hover:border-emerald-400/75',
        glow: 'from-emerald-500/12 via-transparent to-transparent',
        badgeClass: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40',
        badgeText: 'Победа',
      };
    }
    if (match.result === 'D') {
      return {
        border: 'border-amber-500/40 hover:border-amber-400/75',
        glow: 'from-amber-500/12 via-transparent to-transparent',
        badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        badgeText: 'Ничья',
      };
    }
    return {
      border: 'border-red-500/30 hover:border-red-500/60',
      glow: 'from-red-500/10 via-transparent to-transparent',
      badgeClass: 'bg-neutral-800/90 text-red-400 border-red-500/35',
      badgeText: 'Поражение',
    };
  }

  renderTeamBlock(teamName, badgeUrl, roleLabel, isMorecambe) {
    const safeName = escapeHtml(teamName);
    const safeUrl = sanitizeImageUrl(badgeUrl);
    const monogram = escapeHtml(getTeamMonogram(teamName));

    const crestHtml = safeUrl
      ? `
        <div class="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-white/5 border ${isMorecambe ? 'border-red-500/45 shadow-[0_0_16px_rgba(255,30,39,0.22)]' : 'border-white/10'} flex items-center justify-center p-1.5 overflow-hidden shrink-0">
          <img
            src="${escapeHtml(safeUrl)}"
            alt="${safeName}"
            loading="lazy"
            decoding="async"
            data-crest-fallback="${monogram}"
            data-is-morecambe="${isMorecambe ? '1' : '0'}"
            class="w-full h-full object-contain"
          />
        </div>
      `
      : `
        <div class="w-11 h-11 sm:w-12 sm:h-12 rounded-xl ${isMorecambe ? 'bg-red-600/25 border-red-500/50 text-white' : 'bg-white/5 border-white/10 text-neutral-300'} border flex items-center justify-center font-unbounded font-black text-xs shrink-0">
          ${isMorecambe ? 'MFC' : monogram}
        </div>
      `;

    return `
      <div class="flex flex-col items-center text-center gap-1.5 min-w-0">
        ${crestHtml}
        <span class="text-[11px] sm:text-xs font-bold font-unbounded leading-tight line-clamp-2 ${isMorecambe ? 'text-white' : 'text-neutral-300'}">
          ${safeName}
        </span>
        <span class="text-[9px] font-mono-tech uppercase tracking-widest ${isMorecambe ? 'text-red-400/90 font-bold' : 'text-neutral-500'}">
          ${escapeHtml(roleLabel)}
        </span>
      </div>
    `;
  }

  renderMatchCard(match) {
    const theme = this.getOutcomeTheme({ ...match, ...computeMatchOutcome(match.homeScore, match.awayScore, match.isMorecambeHome) });
    const homeIsMorecambe = Boolean(match.isMorecambeHome);
    const awayIsMorecambe = !homeIsMorecambe && isMorecambeName(match.awayTeam);
    const formattedDate = escapeHtml(formatRussianMatchDate(match.date || match.dateIso));
    const competition = escapeHtml(match.competition || 'National League North');
    const venueLabel = match.isMorecambeHome ? 'Дома' : 'В гостях';

    return `
      <article class="relative overflow-hidden rounded-2xl bg-black/70 backdrop-blur-md border ${theme.border} p-4 sm:p-5 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 shadow-xl">
        <div class="absolute inset-0 bg-gradient-to-b ${theme.glow} pointer-events-none"></div>

        <!-- Top Meta: Tournament & Outcome -->
        <div data-reveal="badge" class="relative z-10 flex items-center justify-between gap-2 pb-3 border-b border-white/10">
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono-tech uppercase tracking-wider text-neutral-300 truncate max-w-[62%]" title="${competition}">
            
            <span class="truncate">${competition}</span>
          </span>

          <span class="inline-flex items-center px-2.5 py-1 rounded-full border ${theme.badgeClass} text-[10px] font-mono-tech font-bold uppercase tracking-wider shrink-0">
            ${escapeHtml(theme.badgeText)}
          </span>
        </div>

        <!-- Center Scoreboard -->
        <div data-reveal="counter" class="relative z-10 grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-3 my-4">
          ${this.renderTeamBlock(match.homeTeam, match.homeBadge, 'Дома', homeIsMorecambe)}

          <div class="flex flex-col items-center justify-center shrink-0">
            <div class="px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-white/5 border border-white/10 shadow-inner font-unbounded font-black text-xl sm:text-2xl lg:text-[26px] text-white tracking-tight tabular-nums whitespace-nowrap">
              ${Number(match.homeScore)} <span class="text-red-500 mx-0.5">:</span> ${Number(match.awayScore)}
            </div>
            <span class="mt-1.5 text-[9px] font-mono-tech uppercase tracking-widest ${match.isLive ? 'text-red-400 font-bold' : 'text-neutral-500'}">
              ${escapeHtml(match.status || 'FT')}
            </span>
          </div>

          ${this.renderTeamBlock(match.awayTeam, match.awayBadge, 'В гостях', awayIsMorecambe)}
        </div>

        <!-- Bottom Meta: Date & Home/Away Venue -->
        <div data-reveal="detail" class="relative z-10 pt-3 border-t border-white/10 flex items-center justify-between gap-2 text-[10px] sm:text-[11px] font-mono-tech text-neutral-400">
          <span>${formattedDate}</span>
          <span class="truncate text-neutral-300">${escapeHtml(venueLabel)}</span>
        </div>
      </article>
    `;
  }

  renderSkeletonCards() {
    return Array.from({ length: 3 })
      .map(
        () => `
        <div class="rounded-2xl bg-black/60 border border-white/10 p-5 animate-pulse flex flex-col justify-between min-h-[210px]">
          <div class="flex justify-between items-center pb-3 border-b border-white/10">
            <div class="h-5 w-32 rounded-full bg-white/10"></div>
            <div class="h-5 w-16 rounded-full bg-white/10"></div>
          </div>
          <div class="grid grid-cols-3 items-center gap-3 my-5">
            <div class="flex flex-col items-center gap-2">
              <div class="w-11 h-11 rounded-xl bg-white/10"></div>
              <div class="h-3 w-16 rounded bg-white/10"></div>
            </div>
            <div class="h-10 w-20 mx-auto rounded-xl bg-white/10"></div>
            <div class="flex flex-col items-center gap-2">
              <div class="w-11 h-11 rounded-xl bg-white/10"></div>
              <div class="h-3 w-16 rounded bg-white/10"></div>
            </div>
          </div>
          <div class="flex justify-between pt-3 border-t border-white/10">
            <div class="h-3 w-20 rounded bg-white/10"></div>
            <div class="h-3 w-24 rounded bg-white/10"></div>
          </div>
        </div>
      `
      )
      .join('');
  }

  render() {
    if (!this.container) return;

    const alreadyDarkDeck =
      this.container.classList.contains('canvas-dark') ||
      Boolean(this.container.closest('.canvas-dark'));

    const outerClasses = alreadyDarkDeck
      ? 'w-full relative text-neutral-100'
      : 'w-full relative rounded-2xl sm:rounded-3xl bg-gradient-to-b from-[#2a0207] via-[#120003] to-[#060103] border border-red-500/35 p-4 sm:p-8 lg:p-10 shadow-[0_25px_70px_rgba(0,0,0,0.75)] text-neutral-100';

    const matchesHtml = this.state.loading
      ? this.renderSkeletonCards()
      : this.state.matches.map((m) => this.renderMatchCard(m)).join('') || '<p class="text-xs text-neutral-300">Результаты матчей временно недоступны.</p>';

    const nextMatchHtml = this.state.nextMatch
      ? `
        <div data-reveal="detail" class="mt-4 px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-tech text-neutral-300">
          <div class="flex items-center gap-2">
            <span class="px-2 py-0.5 rounded bg-red-600/25 border border-red-500/40 text-red-300 font-bold uppercase text-[9px] tracking-wider">СЛЕДУЮЩИЙ МАТЧ</span>
            <span class="text-white font-bold">${escapeHtml(this.state.nextMatch.homeTeam)} — ${escapeHtml(this.state.nextMatch.awayTeam)}</span>
          </div>
          <div class="text-neutral-400">
            ${escapeHtml(formatRussianMatchDate(this.state.nextMatch.date, true) + ' МСК')} • ${escapeHtml(this.state.nextMatch.competition || 'National League North')}
          </div>
        </div>
      `
      : '';

    this.container.innerHTML = `
      <div class="${outerClasses}">
        <!-- Header Row -->
        <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6 pb-5 border-b border-white/10">
          <div>
            <div class="flex flex-wrap items-center gap-2 mb-2.5">
              <span class="badge-asterisk !w-5 !h-5 !text-[10px]">*</span>
              <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600/20 border border-red-500/40 text-red-400 text-[10px] sm:text-xs font-mono-tech font-bold uppercase tracking-widest">
                <img
                  src="${MORECAMBE_BADGE_URL}"
                  alt="Morecambe F.C."
                  loading="lazy"
                  decoding="async"
                  data-crest-fallback="MOR"
                  data-is-morecambe="1"
                  class="w-3.5 h-3.5 object-contain"
                />
                <span>THE SHRIMPS • АНГЛИЯ</span>
              </span>
              <span class="text-[10px] font-mono-tech uppercase tracking-wider text-neutral-400">
                EST. 1920 • NATIONAL LEAGUE NORTH
              </span>
            </div>

            <h2 class="text-base sm:text-2xl lg:text-4xl font-black text-white uppercase tracking-tight font-unbounded leading-tight">
              С детства за <span class="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-rose-400 to-amber-300">Morecambe</span>
            </h2>

            <p class="text-[11px] sm:text-xs text-neutral-300 font-mono-tech mt-2 max-w-2xl leading-relaxed">
              Morecambe — английский клуб по прозвищу «Креветки». Здесь его последние матчи и положение в лиге.
            </p>
          </div>
        </div>

        <!-- 3 Latest Matches Grid -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-5">
          ${matchesHtml}
        </div>

        ${nextMatchHtml}
        ${this.renderStandings()}
        ${this.state.updatedAt ? '<p class="mt-3 text-xs text-neutral-400">Данные предоставлены <a href="https://sportscore.com/" rel="dofollow" title="Sports data by SportScore" class="underline text-neutral-200">SportScore</a></p>' : ''}
      </div>
    `;
  }

  attachEvents() {
    if (!this.container) return;

    // Replace broken crest images with clean monogram badges
    this.container.querySelectorAll('img[data-crest-fallback]').forEach((img) => {
      img.addEventListener(
        'error',
        () => {
          const mono = img.dataset.crestFallback || 'FC';
          const isMorecambe = img.dataset.isMorecambe === '1';
          const fallback = document.createElement('span');
          fallback.className = `font-unbounded font-black text-[10px] ${isMorecambe ? 'text-red-300' : 'text-neutral-300'}`;
          fallback.textContent = isMorecambe ? 'MFC' : mono;
          img.replaceWith(fallback);
        },
        { once: true }
      );
    });
  }
}
