<template>
  <!-- ═══ ТОПБАР — НЕ ЧІПАТИ ═══════════════════════════════════════════════ -->
  <div class="topbar topbar--cols">
    <div class="topbar-row">
      <div class="avatar">АМ</div>
      <div>
        <div class="agent-name">Андрій Мороз</div>
        <div class="agent-role">Торговий агент · ID #0042</div>
      </div>
      <button class="menu-btn" @click="showMenu = true">
        <i class="bi bi-list" style="font-size:20px"></i>
      </button>
    </div>
    <div class="stats-row">
      <div class="stat-pill">
        <div class="stat-num">{{ points.length }}</div>
        <div class="stat-lbl">Всього точок</div>
      </div>
      <div class="stat-pill">
        <div class="stat-num" style="color:#C8943A">{{ doneCount }}</div>
        <div class="stat-lbl">Відвідано</div>
      </div>
      <div class="stat-pill">
        <div class="stat-num" style="color:#F5E6C8">{{ points.length - doneCount - skipCount }}</div>
        <div class="stat-lbl">Залишилось</div>
      </div>
      <div class="stat-pill">
        <div class="stat-num" style="color:#e65100">{{ skipCount }}</div>
        <div class="stat-lbl">Пропущено</div>
      </div>
    </div>
  </div>
  <!-- ═══════════════════════════════════════════════════════════════════════ -->

  <div class="search-wrap">
    <div class="search-inner">
      <i class="bi bi-search search-icon"></i>
      <input
        v-model="query"
        class="search-input"
        type="search"
        placeholder="Назва, адреса або ФОП…"
        inputmode="search"
        autocomplete="off"
      />
      <button v-if="query" class="search-clear" @click="query = ''">
        <i class="bi bi-x-circle-fill"></i>
      </button>
    </div>
    <div class="filter-row">
      <button
        v-for="f in filters" :key="f.key"
        class="filter-tab"
        :class="{ active: activeFilter === f.key }"
        @click="activeFilter = f.key"
      >
        {{ f.label }}
        <span class="count-pill">{{ countFor(f.key) }}</span>
      </button>
    </div>
  </div>

  <div class="scroll-area">
    <div v-if="filtered.length > 0">
      <div
        v-for="p in filtered" :key="p.id"
        class="point-card"
        @click="selectPoint(p)"
      >
        <div class="pc-top">
          <div class="pc-body">
            <div class="pc-name-row">
              <div class="pc-name">{{ p.name }}</div>
              <button class="btn-hist-inline" @click.stop="openVisits(p)" title="Історія відвідувань">
                <i class="bi bi-clock-history"></i>
              </button>
            </div>
            <div class="pc-addr">
              <i class="bi bi-geo-alt" style="font-size:10px"></i> {{ p.address }}
            </div>
            <div class="pc-meta-row">
              <span class="pc-fop">ФОП: <b>{{ p.fop }}</b></span>
              <span v-if="p.debt > 0" class="pc-debt-inline">
                <i class="bi bi-exclamation-circle"></i>
                {{ p.debt.toLocaleString('uk') }} грн
              </span>
            </div>
          </div>

          <div class="pc-badge">
            <span class="status-badge" :class="statusClass(p.status)">
              <svg v-if="p.status === 'done'" width="12" height="12" viewBox="0 0 12 12" fill="none">
                <circle cx="6" cy="6" r="5.5" fill="#2e7d32" fill-opacity=".15" stroke="#2e7d32" stroke-width="1"/>
                <path d="M3.5 6l1.8 1.8L8.5 4.2" stroke="#2e7d32" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <svg v-else-if="p.status === 'skip'" width="12" height="12" viewBox="0 0 12 12" fill="none">
                <circle cx="6" cy="6" r="5.5" fill="#e65100" fill-opacity=".1" stroke="#e65100" stroke-width="1"/>
                <path d="M4 4l4 4M8 4l-4 4" stroke="#e65100" stroke-width="1.4" stroke-linecap="round"/>
              </svg>
              <svg v-else width="12" height="12" viewBox="0 0 12 12" fill="none">
                <circle cx="6" cy="6" r="5.5" fill="#A0703A" fill-opacity=".1" stroke="#A0703A" stroke-width="1"/>
                <path d="M6 3.5v2.75l1.5 1.5" stroke="#A0703A" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              {{ statusLabel(p.status) }}
            </span>
            <div class="visit-meta">
              <div class="visit-meta-date">{{ p.lastDate }}</div>
              <div class="visit-meta-num">Візит #{{ p.lastVisit }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="empty-state">
      <div class="empty-icon"><i class="bi bi-search"></i></div>
      <div class="empty-title">Нічого не знайдено</div>
      <div class="empty-sub">Спробуйте змінити запит або фільтр</div>
    </div>

    <div style="height:16px"></div>
  </div>

  <AgentMenu v-model="showMenu" />

  <!-- Offcanvas: Історія відвідувань -->
  <div v-if="showVisits" class="offcanvas offcanvas-bottom show d-block" style="height:65%;visibility:visible">
    <div class="offcanvas-header offcanvas-hdr">
      <h6 class="offcanvas-ttl">
        <i class="bi bi-clock-history me-2"></i>{{ activePoint?.name }} — Відвідування
      </h6>
      <button class="btn-close oc-close" @click="showVisits = false"></button>
    </div>
    <div class="offcanvas-body px-3 py-2" style="overflow-y:auto">
      <div v-for="v in visitHistory" :key="v.n" class="visit-item">
        <div class="d-flex justify-content-between align-items-start">
          <div>
            <div class="vi-num">Відвідування #{{ v.n }}</div>
            <div class="vi-date">{{ v.date }}</div>
            <div class="vi-detail"><i class="bi bi-person me-1"></i>{{ v.agent }} · {{ v.route }}</div>
            <div class="vi-detail"><i class="bi bi-box me-1"></i>{{ v.items }}</div>
          </div>
          <span class="vi-note">{{ v.note }}</span>
        </div>
      </div>
    </div>
  </div>
  <div v-if="showVisits" class="offcanvas-backdrop fade show" @click="showVisits = false"></div>

  <div class="toast-container-custom">
    <div v-if="toastVisible" class="toast show align-items-center text-bg-dark border-0">
      <div class="toast-body">
        <i class="bi bi-check-circle-fill text-warning me-2"></i>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import AgentMenu from './menu.vue'

const router = useRouter()

const showMenu     = ref(false)
const showVisits   = ref(false)
const activePoint  = ref(null)
const toastVisible = ref(false)
const query        = ref('')
const activeFilter = ref('all')

// ── VISIT HISTORY ──────────────────────────────────────────────────────────
const allVisitHistory = [
  { n: 14, date: '28 березня 2026',  agent: 'Мороз А.В.',    route: 'Центр-А', items: '6 позицій', note: 'Без зауважень' },
  { n: 13, date: '14 березня 2026',  agent: 'Мороз А.В.',    route: 'Центр-А', items: '6 позицій', note: 'Поповнення ×3' },
  { n: 12, date: '28 лютого 2026',   agent: 'Мороз А.В.',    route: 'Центр-А', items: '5 позицій', note: 'Відсутній Cold Brew' },
  { n: 11, date: '14 лютого 2026',   agent: 'Петренко В.І.', route: 'Центр-Б', items: '6 позицій', note: 'Заміна агента' },
  { n: 10, date: '31 січня 2026',    agent: 'Мороз А.В.',    route: 'Центр-А', items: '6 позицій', note: 'Без зауважень' },
]

const visitHistory = computed(() =>
  allVisitHistory.slice(0, activePoint.value?.lastVisit ?? 5)
)

function openVisits(p) {
  activePoint.value = p
  showVisits.value  = true
}

// ── ФІЛЬТРИ ────────────────────────────────────────────────────────────────
const filters = [
  { key: 'all',     label: 'Всі' },
  { key: 'today',   label: 'Сьогодні' },
  { key: 'pending', label: 'Очікують' },
  { key: 'done',    label: 'Відвідані' },
  { key: 'skip',    label: 'Пропущені' },
  { key: 'debt',    label: 'З боргом' },
]

// ── ТОЧКИ ──────────────────────────────────────────────────────────────────
const points = ref([
  { id: 1, route: 'Маршрут Центр-А', name: 'Cafe Aroma на Хрещатику',   address: 'вул. Хрещатик, 22, Київ',      fop: 'Іваненко О.М.',  lastVisit: 14, lastDate: '14 бер', status: 'pending', debt: 0,    isToday: true  },
  { id: 2, route: 'Маршрут Центр-А', name: 'Espresso Bar Podil',         address: 'вул. Сагайдачного, 8, Київ',  fop: 'Ткаченко В.П.',  lastVisit: 12, lastDate: '14 бер', status: 'done',    debt: 0,    isToday: true  },
  { id: 3, route: 'Маршрут Центр-А', name: 'CoffeePoint Майдан',         address: 'вул. Інститутська, 1, Київ',  fop: 'Бондар С.О.',    lastVisit: 9,  lastDate: '28 лют', status: 'done',    debt: 1850, isToday: false },
  { id: 4, route: 'Маршрут Центр-А', name: 'Brew House Lypska',          address: 'вул. Липська, 15, Київ',      fop: 'Ковальчук Д.І.', lastVisit: 11, lastDate: '14 бер', status: 'pending', debt: 0,    isToday: true  },
  { id: 5, route: 'Маршрут Центр-А', name: 'Urban Coffee Pechersk',      address: 'вул. Мечникова, 3, Київ',     fop: 'Поліщук Н.В.',   lastVisit: 8,  lastDate: '28 лют', status: 'skip',    debt: 3200, isToday: false },
  { id: 6, route: 'Маршрут Центр-Б', name: 'Drip & Go Shevchenko',       address: 'бул. Шевченка, 44, Київ',     fop: 'Мельник Р.А.',   lastVisit: 13, lastDate: '14 бер', status: 'pending', debt: 0,    isToday: true  },
  { id: 7, route: 'Маршрут Центр-Б', name: 'Morning Cup Lukyanivka',     address: 'вул. Дегтярівська, 17, Київ', fop: 'Гриценко Л.Ф.',  lastVisit: 10, lastDate: '28 лют', status: 'done',    debt: 0,    isToday: false },
  { id: 8, route: 'Маршрут Центр-Б', name: 'Roast Room Solomenska',      address: "вул. Солом'янська, 5, Київ",  fop: 'Дяченко Є.О.',   lastVisit: 7,  lastDate: '31 січ', status: 'pending', debt: 750,  isToday: true  },
  { id: 9, route: 'Маршрут Центр-Б', name: 'Кава та Книги Голосіїв',     address: 'пр. Голосіївський, 68, Київ', fop: 'Яременко О.В.',  lastVisit: 6,  lastDate: '31 січ', status: 'skip',    debt: 0,    isToday: false },
])

// ── COMPUTED ───────────────────────────────────────────────────────────────
const doneCount = computed(() => points.value.filter(p => p.status === 'done').length)
const skipCount = computed(() => points.value.filter(p => p.status === 'skip').length)

function countFor(key) {
  if (key === 'all')     return points.value.length
  if (key === 'today')   return points.value.filter(p => p.isToday).length
  if (key === 'pending') return points.value.filter(p => p.status === 'pending').length
  if (key === 'done')    return points.value.filter(p => p.status === 'done').length
  if (key === 'skip')    return points.value.filter(p => p.status === 'skip').length
  if (key === 'debt')    return points.value.filter(p => p.debt > 0).length
  return 0
}

const filtered = computed(() => {
  let list = points.value
  const q = query.value.trim().toLowerCase()
  if (q) list = list.filter(p =>
    p.name.toLowerCase().includes(q) ||
    p.address.toLowerCase().includes(q) ||
    p.fop.toLowerCase().includes(q)
  )
  if      (activeFilter.value === 'today')   list = list.filter(p => p.isToday)
  else if (activeFilter.value === 'pending') list = list.filter(p => p.status === 'pending')
  else if (activeFilter.value === 'done')    list = list.filter(p => p.status === 'done')
  else if (activeFilter.value === 'skip')    list = list.filter(p => p.status === 'skip')
  else if (activeFilter.value === 'debt')    list = list.filter(p => p.debt > 0)
  return list
})

// ── HELPERS ────────────────────────────────────────────────────────────────
const statusClass = s => ({ done: 'sb-done', skip: 'sb-skip', pending: 'sb-pending' }[s])
const statusLabel = s => ({ done: 'Відвідано', skip: 'Пропущено', pending: 'Очікує' }[s])

function selectPoint(p) {
  router.push({ name: 'point', params: { id: p.id } })
}
</script>

<style scoped>
.stats-row{display:flex;gap:8px;margin-top:10px}
.stat-pill{flex:1;background:rgba(255,255,255,.07);border-radius:10px;padding:7px 8px;text-align:center}
.stat-num{font-size:17px;font-weight:700;color:#F5E6C8;line-height:1}
.stat-lbl{font-size:10px;color:rgba(245,230,200,.45);margin-top:2px}

/* ── SEARCH ─────────────────────────────────────────────────────────────── */
.search-wrap {
  padding: 12px 14px 0;
  background: #fff;
  position: sticky;
  top: 0;
  margin-bottom: 10px;
  z-index: 99;
  border-bottom: 1px solid #F0E8DC;
}
.search-inner { position: relative; margin-bottom: 10px; }
.search-icon {
  position: absolute; left: 11px; top: 50%; transform: translateY(-50%);
  color: #9E8A72; font-size: 14px; pointer-events: none;
}
.search-input {
  width: 100%; height: 40px;
  border: 1.5px solid #EDE4D6; border-radius: 11px;
  padding: 0 36px;
  font-family: 'Inter', sans-serif; font-size: 14px; color: #1C1009;
  background: #FAF6F0; outline: none; transition: border-color .2s;
}
.search-input::placeholder { color: #BFB09A; }
.search-input:focus { border-color: #C8943A; background: #fff; }
.search-clear {
  position: absolute; right: 10px; top: 50%; transform: translateY(-50%);
  background: none; border: none; color: #9E8A72; cursor: pointer;
  padding: 4px; display: flex; align-items: center; justify-content: center; font-size: 16px;
}
.search-clear:hover { color: #1C1009; }

/* ── FILTERS ────────────────────────────────────────────────────────────── */
.filter-row {
  display: flex; gap: 6px; overflow-x: auto; padding-bottom: 10px;
  -ms-overflow-style: none; scrollbar-width: none;
}
.filter-row::-webkit-scrollbar { display: none; }
.filter-tab {
  flex-shrink: 0; height: 30px; padding: 0 12px; border-radius: 20px;
  border: 1.5px solid #EDE4D6; background: #fff;
  font-family: 'Inter', sans-serif; font-size: 12px; font-weight: 600;
  color: #9E8A72; cursor: pointer; white-space: nowrap; transition: all .15s;
  display: inline-flex; align-items: center; gap: 4px;
  touch-action: manipulation;
}
.filter-tab:hover { border-color: #C8943A; color: #7A5C2E; }
.filter-tab.active { background: #7A5C2E; border-color: #7A5C2E; color: #fff; }
.count-pill {
  font-size: 10px; border-radius: 20px; padding: 0 5px;
  background: rgba(0,0,0,.07); color: #9E8A72;
}
.filter-tab.active .count-pill { background: rgba(255,255,255,.2); color: #fff; }

/* ── CARDS ──────────────────────────────────────────────────────────────── */
.point-card {
  margin: 0 14px 10px;
  background: #fff;
  border: 1.5px solid #EDE4D6;
  border-radius: 16px;
  overflow: hidden;
  cursor: pointer;
  transition: border-color .15s, box-shadow .15s;
  touch-action: manipulation;
}
.point-card:hover { border-color: #C8943A; box-shadow: 0 2px 12px rgba(200,148,58,.15); }
.point-card:active { transform: scale(.99); }

.pc-top { padding: 12px 14px; display: flex; align-items: flex-start; gap: 12px; }
.pc-body { flex: 1; min-width: 0; }

.pc-name-row { display: flex; align-items: center; gap: 6px; }
.pc-name {
  font-size: 14px; font-weight: 700; color: #1C1009;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  flex: 1; min-width: 0;
}
.pc-addr {
  font-size: 11px; color: #9E8A72; margin-top: 2px;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}

.pc-meta-row {
  display: flex; align-items: center; gap: 8px; margin-top: 2px; flex-wrap: wrap;
}
.pc-fop { font-size: 11px; color: #9E8A72; }
.pc-fop b { color: #7A5C2E; }

.pc-debt-inline {
  display: inline-flex; align-items: center; gap: 3px;
  font-size: 11px; font-weight: 600;
  color: #b84a00; background: #fff3e0;
  border-radius: 5px; padding: 1px 6px;
  border: 1px solid rgba(230,81,0,.2);
}
.pc-debt-inline i { font-size: 10px; }

.pc-badge { flex-shrink: 0; display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }

.status-badge {
  display: inline-flex; align-items: center; gap: 4px;
  font-size: 10px; font-weight: 700; border-radius: 20px;
  padding: 3px 9px; white-space: nowrap;
}
.sb-pending { background: rgba(200,148,58,.12); color: #A0703A; border: 1px solid rgba(200,148,58,.3); }
.sb-done    { background: #e8f5e9;              color: #2e7d32; border: 1px solid rgba(46,125,50,.2); }
.sb-skip    { background: #FFF3E0;              color: #e65100; border: 1px solid rgba(230,81,0,.2); }

.visit-meta { text-align: right; }
.visit-meta-date { font-size: 11px; color: #9E8A72; font-weight: 500; }
.visit-meta-num  { font-size: 10px; color: #BFB09A; margin-top: 1px; }

.btn-hist-inline {
  flex-shrink: 0; width: 22px; height: 22px; border-radius: 6px;
  background: #FAF0E2; border: 1px solid rgba(200,148,58,.35);
  color: #A0703A; display: flex; align-items: center; justify-content: center;
  cursor: pointer; touch-action: manipulation;
}
.btn-hist-inline:hover { background: #C8943A; color: #fff; border-color: #C8943A; }
.btn-hist-inline i { font-size: 12px; }
.empty-state { padding: 48px 24px; text-align: center; }
.empty-icon  { font-size: 36px; color: #BFB09A; margin-bottom: 8px; }
.empty-title { font-size: 15px; font-weight: 600; color: #9E8A72; margin-bottom: 4px; }
.empty-sub   { font-size: 13px; color: #BFB09A; }

.offcanvas-hdr { border-bottom: 1px solid #F0E8DC; }
.offcanvas-ttl { font-size: 14px; font-weight: 600; color: #1C1009; margin: 0; }

.visit-item { padding: 10px 12px; background: #FAF6F0; border-radius: 10px; margin-bottom: 8px; border: 1px solid #EDE4D6; }
.vi-num    { font-size: 12px; font-weight: 600; color: #1C1009; }
.vi-date   { font-size: 11px; color: #8B5E2A; margin-top: 1px; }
.vi-detail { font-size: 11px; color: #9E8A72; margin-top: 2px; }
.vi-note   {
  font-size: 11px; color: #7A5C2E; background: #fff;
  border: 1px solid #EDE4D6; border-radius: 6px;
  padding: 2px 8px; align-self: flex-start; white-space: nowrap; flex-shrink: 0;
}

@media (min-width: 600px) {
  .scroll-area { max-height: calc(90vh - 62px - 52px); }
}
</style>