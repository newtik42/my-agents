<template>
  <!-- ── TOPBAR ─────────────────────────────── -->
  <div class="topbar topbar--cols">
    <div class="topbar-row">
      <button class="btn-back-top" @click="showConfirm = true">
        <i class="bi bi-chevron-left"></i>
      </button>
      <div class="avatar">АМ</div>
      <div>
        <div class="agent-name">Андрій Мороз</div>
        <div class="agent-role">Торговий агент · ID #0042</div>
      </div>
      <button class="menu-btn" @click="showMenu = true">
        <i class="bi bi-list" style="font-size:20px"></i>
      </button>
    </div>
  </div>

  <!-- ── SCROLL AREA ────────────────────────── -->
  <div class="scroll-area">

    <!-- POINT INFO BLOCK -->
    <div class="point-block">
      <div class="point-info">
        <div class="point-address-line">
          <i class="bi bi-geo-alt-fill"></i>вул. Хрещатик, 22, Київ · 01001
        </div>
        <div class="point-name">Cafe Aroma на Хрещатику</div>
        <div class="point-meta">
          <span>ФОП: <b>Іваненко О.М.</b></span>
        </div>
        <div class="visit-row">
          <div class="visit-pill">
            <div class="dot"></div>28 бер 2026 · Відвідування #14
          </div>
          <button class="btn-hist-point" @click="showVisits = true">
            <i class="bi bi-clock-history me-1"></i>Відвідування
          </button>
        </div>
      </div>
    </div>

    <!-- SECTION LABEL -->
    <div class="section-label">Знімання залишків кави</div>

    <!-- COFFEE ITEMS -->
    <div v-for="c in coffees" :key="c.id" class="coffee-item">
      <div class="ci-body">
        <div class="ci-name">{{ c.name }}</div>
        <div class="ci-price">{{ c.price }} грн / порція</div>
        <div class="ci-prev-label">Попереднє показання</div>
        <div class="ci-prev-val">
          {{ c.count }} <span class="unit">{{ portionWord(c.count) }}</span>
          <span
            v-if="c.count !== c.prev"
            class="diff-badge"
            :class="c.count > c.prev ? 'diff-plus' : 'diff-minus'"
          >{{ diffLabel(c) }}</span>
        </div>
      </div>
      <div class="ci-right">
        <button class="btn-hist-icon" @click="openReadings(c)">
          <i class="bi bi-clock-history"></i>
        </button>
        <div class="counter">
          <button class="cnt-btn" @click="dec(c)" :disabled="c.count <= c.prev">−</button>
          <input
            class="cnt-input"
            type="number"
            :min="c.prev"
            :value="c.count"
            @change="onInput(c, $event)"
            @blur="onInput(c, $event)"
            inputmode="numeric"
            pattern="[0-9]*"
          />
          <button class="cnt-btn" @click="inc(c)">+</button>
        </div>
      </div>
    </div>

    <!-- BASKET / TOTAL -->
    <div v-if="basketItems.length > 0" class="basket-wrap">
      <div class="basket-header">
        <div class="basket-title">
          <i class="bi bi-cart3" style="font-size:15px"></i>
          Замовлення
          <span class="basket-count">{{ basketItems.length }} поз.</span>
        </div>
        <span class="basket-changed">{{ changedCount }} з {{ coffees.length }} змінено</span>
      </div>
      <div v-for="b in basketItems" :key="b.id" class="basket-row">
        <span class="basket-name">{{ b.name }}</span>
        <span class="basket-qty">+{{ b.added }} {{ portionWord(b.added) }} × {{ b.price }} грн</span>
        <span class="basket-price">{{ b.total.toLocaleString('uk') }} грн</span>
      </div>
      <div class="total-section">
        <div class="total-main-row">
          <div>
            <div class="total-lbl">Разом до оплати</div>
            <div class="total-val">
              {{ paidAmount.toLocaleString('uk') }} грн<span>з ПДВ</span>
            </div>
          </div>
          <button class="btn-edit-total" @click="openDebtModal">
            <i class="bi bi-pencil" style="font-size:11px"></i>
            Змінити суму
          </button>
        </div>
        <div v-if="debtAmount > 0" class="debt-row">
          <span class="debt-lbl">
            <i class="bi bi-exclamation-circle me-1"></i>Борг
          </span>
          <span class="debt-val">{{ debtAmount.toLocaleString('uk') }} грн</span>
        </div>
      </div>
    </div>
    <div v-else class="basket-empty">
      <div style="font-size:11px;color:#9E8A72">
        Натисніть «+», щоб додати позицію до замовлення
      </div>
    </div>

    <!-- COMMENT TOGGLE -->
    <div class="comment-toggle">
  <button class="btn-comment-toggle d-flex align-items-center justify-content-between" @click="showComment = !showComment">
    
    <span class="btn-comment-toggle-lbl d-flex align-items-center">
      <span class="icon-circle-wrapper me-2">
        <i :class="showComment ? 'bi bi-dash-lg' : 'bi bi-plus-lg'"></i>
      </span>
      Коментар до візиту
    </span>

    <div class="d-flex align-items-center">
      <span v-if="!showComment && comment" class="badge-note me-2">Є нотатка</span>
      <i :class="showComment ? 'bi bi-chevron-up' : 'bi bi-chevron-down'" class="chevron-icon"></i>
    </div>
  </button>

  <div v-if="showComment" class="comment-body mt-2">
    <textarea
      class="comment-field"
      v-model="comment"
      placeholder="Додайте нотатку або коментар…"
      rows="3"
    ></textarea>
  </div>
</div>

    <div style="height:16px"></div>
  </div>

  <!-- ── FIXED BOTTOM BAR ───────────────────── -->
  <div class="bottom-bar">
    <button class="btn-continue" @click="submit">
      <i class="bi bi-arrow-right-circle"></i>
      Продовжити
      <span v-if="paidAmount > 0" class="btn-total-pill">
        {{ paidAmount.toLocaleString('uk') }} грн
      </span>
    </button>
  </div>

  <!-- ── CONFIRM BACK MODAL ─────────────────── -->
  <div v-if="showConfirm" class="modal-overlay" @click.self="showConfirm = false">
    <div class="modal-box">
      <div class="modal-icon"><i class="bi bi-arrow-left-circle"></i></div>
      <div class="modal-title">Змінити точку?</div>
      <div class="modal-sub">
        Введені дані для <b>Cafe Aroma</b> буде скинуто. Ви впевнені?
      </div>
      <div class="modal-actions">
        <button class="modal-btn-cancel" @click="showConfirm = false">Залишитись</button>
        <button class="modal-btn-confirm" @click="goBack">Так, назад</button>
      </div>
    </div>
  </div>

  <!-- ── DEBT / PAYMENT MODAL ───────────────── -->
  <div v-if="showDebt" class="modal-overlay" @click.self="showDebt = false">
    <div class="modal-box modal-left">
      <div style="font-size:15px;font-weight:700;color:#1C1009;margin-bottom:14px;display:flex;align-items:center;gap:8px">
        <i class="bi bi-wallet2" style="color:#C8943A;font-size:18px"></i>
        Розрахунок оплати
      </div>
      <div class="debt-modal-row">
        <span class="debt-modal-lbl">Сума замовлення</span>
        <span class="debt-modal-val">{{ grandTotal.toLocaleString('uk') }} грн</span>
      </div>
      <div class="debt-field-wrap">
        <div class="debt-field-label">Сума фактичної оплати</div>
        <input
          class="debt-field"
          type="number"
          min="0"
          :max="grandTotal"
          v-model.number="debtInput"
          inputmode="numeric"
          placeholder="0"
        />
      </div>
      <div class="debt-result">
        <span class="debt-result-lbl">{{ debtInput >= grandTotal ? 'Переплата' : 'Борг' }}</span>
        <span class="debt-result-val" :class="debtInput >= grandTotal ? 'ok' : ''">
          {{ Math.abs(grandTotal - (debtInput || 0)).toLocaleString('uk') }} грн
        </span>
      </div>
      <div class="modal-actions">
        <button class="modal-btn-cancel" @click="showDebt = false">Скасувати</button>
        <button class="modal-btn-confirm" @click="applyDebt">Застосувати</button>
      </div>
    </div>
  </div>

  <AgentMenu v-model="showMenu" />

  <!-- ── VISIT HISTORY offcanvas ────────────── -->
  <div v-if="showVisits" class="offcanvas offcanvas-bottom show d-block" style="height:65%;visibility:visible">
    <div class="offcanvas-header offcanvas-hdr">
      <h6 class="offcanvas-ttl">
        <i class="bi bi-clock-history me-2"></i>Cafe Aroma — Відвідування
      </h6>
      <button class="btn-close oc-close" @click="showVisits = false"></button>
    </div>
    <div class="offcanvas-body px-3 py-2" style="overflow-y:auto">
      <div v-for="v in visits" :key="v.n" class="visit-item">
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

  <!-- ── READING HISTORY offcanvas ──────────── -->
  <div v-if="activeCoffee" class="offcanvas offcanvas-bottom show d-block" style="height:55%;visibility:visible">
    <div class="offcanvas-header offcanvas-hdr">
      <h6 class="offcanvas-ttl">
        <i class="bi bi-graph-up me-2"></i>{{ activeCoffee.name }}
      </h6>
      <button class="btn-close oc-close" @click="activeCoffee = null"></button>
    </div>
    <div class="offcanvas-body px-3 py-2" style="overflow-y:auto">
      <div style="font-size:12px;color:#9E8A72;padding-bottom:10px;border-bottom:1px solid #F0E8DC;margin-bottom:4px">
        Поточне: <strong style="color:#1C1009;font-size:15px">{{ activeCoffee.count }} порцій</strong>
        &ensp;·&ensp;
        Попереднє: <strong style="color:#C8943A">{{ activeCoffee.prev }} порцій</strong>
      </div>
      <div v-for="(h, i) in activeCoffee.history" :key="i" class="reading-row">
        <div>
          <div class="rr-date">{{ h.d }}</div>
          <div class="rr-val">{{ h.v }} порцій</div>
        </div>
        <div class="text-end">
          <div class="rr-agent">{{ h.a }}</div>
          <span class="diff-badge diff-plus mt-1 d-inline-block">
            +{{ h.v - (activeCoffee.history[i + 1]?.v || 0) }}
          </span>
        </div>
      </div>
    </div>
  </div>
  <div v-if="activeCoffee" class="offcanvas-backdrop fade show" @click="activeCoffee = null"></div>

  <!-- ── TOAST ──────────────────────────────── -->
  <div class="toast-container-custom">
    <div v-if="toastVisible" class="toast show align-items-center text-bg-dark border-0">
      <div class="toast-body">
        <i class="bi bi-check-circle-fill text-warning me-2"></i>Дані збережено успішно
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watchEffect } from 'vue'
import { useRouter } from 'vue-router'
import AgentMenu from './menu.vue'

const router = useRouter()

// ── UI STATE ────────────────────────────────────
const showMenu     = ref(false)
const showVisits   = ref(false)
const activeCoffee = ref(null)
const toastVisible = ref(false)
const showConfirm  = ref(false)
const comment      = ref('')
const showComment  = ref(false)
const showDebt     = ref(false)
const debtInput    = ref(0)
const paidAmount   = ref(0)
const debtAmount   = ref(0)
const debtEdited   = ref(false)

// ── DATA ─────────────────────────────────────────
const coffees = ref([
  { id: 1, name: 'Espresso Arabica',  price: 320, prev: 142, count: 142, history: [{ d: '14 бер 2026', v: 128, a: 'Мороз А.' }, { d: '28 лют 2026', v: 110, a: 'Мороз А.' }, { d: '14 лют 2026', v: 95,  a: 'Петренко В.' }, { d: '31 січ 2026', v: 78,  a: 'Мороз А.' }] },
  { id: 2, name: 'Cappuccino Milano', price: 285, prev: 87,  count: 87,  history: [{ d: '14 бер 2026', v: 80,  a: 'Мороз А.' }, { d: '28 лют 2026', v: 72,  a: 'Мороз А.' }, { d: '14 лют 2026', v: 60,  a: 'Петренко В.' }, { d: '31 січ 2026', v: 50,  a: 'Мороз А.' }] },
  { id: 3, name: 'Latte Classic',     price: 265, prev: 203, count: 203, history: [{ d: '14 бер 2026', v: 188, a: 'Мороз А.' }, { d: '28 лют 2026', v: 170, a: 'Мороз А.' }, { d: '14 лют 2026', v: 155, a: 'Мороз А.' }, { d: '31 січ 2026', v: 140, a: 'Петренко В.' }] },
  { id: 4, name: 'Lungo Premium',     price: 340, prev: 56,  count: 56,  history: [{ d: '14 бер 2026', v: 50,  a: 'Мороз А.' }, { d: '28 лют 2026', v: 44,  a: 'Мороз А.' }, { d: '14 лют 2026', v: 38,  a: 'Мороз А.' }, { d: '31 січ 2026', v: 30,  a: 'Петренко В.' }] },
  { id: 5, name: 'Flat White',        price: 295, prev: 119, count: 119, history: [{ d: '14 бер 2026', v: 111, a: 'Мороз А.' }, { d: '28 лют 2026', v: 100, a: 'Мороз А.' }, { d: '14 лют 2026', v: 88,  a: 'Петренко В.' }, { d: '31 січ 2026', v: 75,  a: 'Мороз А.' }] },
  { id: 6, name: 'Cold Brew Dark',    price: 310, prev: 34,  count: 34,  history: [{ d: '14 бер 2026', v: 30,  a: 'Мороз А.' }, { d: '28 лют 2026', v: 24,  a: 'Мороз А.' }, { d: '14 лют 2026', v: 18,  a: 'Петренко В.' }, { d: '31 січ 2026', v: 10,  a: 'Мороз А.' }] },
])

const visits = [
  { n: 14, date: '28 березня 2026', agent: 'Мороз А.В.',    route: 'Центр-А', items: '6 позицій', note: 'Без зауважень' },
  { n: 13, date: '14 березня 2026', agent: 'Мороз А.В.',    route: 'Центр-А', items: '6 позицій', note: 'Поповнення ×3' },
  { n: 12, date: '28 лютого 2026',  agent: 'Мороз А.В.',    route: 'Центр-А', items: '5 позицій', note: 'Відсутній Cold Brew' },
  { n: 11, date: '14 лютого 2026',  agent: 'Петренко В.І.', route: 'Центр-Б', items: '6 позицій', note: 'Заміна агента' },
  { n: 10, date: '31 січня 2026',   agent: 'Мороз А.В.',    route: 'Центр-А', items: '6 позицій', note: 'Без зауважень' },
]

const portionWord = (n) => {
  const mod10 = n % 10
  const mod100 = n % 100

  if (mod10 === 1 && mod100 !== 11) {
    return 'порція'
  }

  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) {
    return 'порції'
  }

  return 'порцій'
}

// ── COUNTER LOGIC ────────────────────────────────
const inc = c => c.count++
const dec = c => { if (c.count > c.prev) c.count-- }
const onInput = (c, e) => {
  const v = parseInt(e.target.value, 10)
  if (isNaN(v) || v < c.prev) { c.count = c.prev; e.target.value = c.prev }
  else c.count = v
}
const diffLabel = c => { const d = c.count - c.prev; return d > 0 ? '+' + d : String(d) }

// ── COMPUTED ─────────────────────────────────────
const changedCount = computed(() => coffees.value.filter(c => c.count !== c.prev).length)

const basketItems = computed(() =>
  coffees.value
    .filter(c => c.count > c.prev)
    .map(c => ({
      id: c.id, name: c.name, price: c.price,
      added: c.count - c.prev,
      total: (c.count - c.prev) * c.price,
    }))
)

const grandTotal = computed(() => basketItems.value.reduce((s, b) => s + b.total, 0))

watchEffect(() => {
  if (!debtEdited.value) {
    paidAmount.value = grandTotal.value
    debtAmount.value = 0
  }
})

// ── DEBT MODAL ───────────────────────────────────
const openDebtModal = () => {
  debtInput.value = paidAmount.value
  showDebt.value = true
}
const applyDebt = () => {
  const paid = Math.max(0, debtInput.value || 0)
  paidAmount.value = paid
  debtAmount.value = Math.max(0, grandTotal.value - paid)
  debtEdited.value = true
  showDebt.value = false
}

// ── ACTIONS ──────────────────────────────────────
const openReadings = c => { activeCoffee.value = c }

const submit = () => {
  toastVisible.value = true
  setTimeout(() => toastVisible.value = false, 2500)
}

const goBack = () => {
  showConfirm.value = false
  coffees.value.forEach(c => c.count = c.prev)
  comment.value = ''
  paidAmount.value = 0
  debtAmount.value = 0
  debtEdited.value = false
  router.back()
}
</script>

<style scoped>

.point-block{background:#FAF6F0;border-bottom:1px solid #EDE4D6}
.point-info{padding:8px 14px 14px}
.point-address-line{font-size:11px;color:#A0703A;font-weight:600;margin-bottom:3px;display:flex;align-items:center;gap:4px}
.point-name{font-size:20px;font-weight:700;color:#1C1009;line-height:1.2}
.point-meta{display:flex;gap:16px;margin-top:6px;flex-wrap:wrap}
.point-meta span{font-size:11px;color:#9E8A72}
.point-meta b{color:#7A5C2E}
.visit-row{display:flex;align-items:center;gap:8px;margin-top:10px;flex-wrap:wrap}
.visit-pill{display:inline-flex;align-items:center;gap:5px;font-size:11px;color:#7A5C2E;background:rgba(200,148,58,.12);border:1px solid rgba(200,148,58,.25);border-radius:20px;padding:3px 10px}
.visit-pill .dot{width:6px;height:6px;border-radius:50%;background:#C8943A;flex-shrink:0}
.btn-hist-point{display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:600;color:#fff;background:#7A5C2E;border:none;border-radius:8px;padding:6px 12px;cursor:pointer;touch-action:manipulation}
.btn-hist-point:hover{background:#C8943A}

.coffee-item{padding:11px 14px;border-bottom:1px solid #F0E8DC;display:flex;align-items:center;gap:10px;background:#fff}
.ci-body{flex:1;min-width:0}
.ci-name{font-size:13px;font-weight:600;color:#1C1009}
.ci-price{font-size:11px;color:#C8943A;font-weight:600;margin-top:1px}
.ci-prev-label{font-size:10px;color:#9E8A72;margin-top:3px}
.ci-prev-val{font-size:19px;font-weight:700;color:#1C1009;line-height:1.15;margin-top:1px;display:flex;align-items:baseline;gap:5px;flex-wrap:wrap}
.ci-prev-val .unit{font-size:12px;font-weight:500;color:#9E8A72}
.ci-right{display:flex;align-items:center;gap:6px;flex-shrink:0}
.btn-hist-icon{width:36px;height:36px;border-radius:8px;background:#7A5C2E;border:none;color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;touch-action:manipulation}
.btn-hist-icon:hover{background:#C8943A}
.btn-hist-icon i{font-size:15px}

.counter{display:flex;align-items:center;border:1.5px solid #7A5C2E;border-radius:11px;overflow:hidden;background:#F3EDE4}
.cnt-btn{width:40px;height:40px;background:transparent;border:none;font-size:22px;line-height:1;color:#7A5C2E;cursor:pointer;display:flex;align-items:center;justify-content:center;font-family:'Inter',sans-serif;touch-action:manipulation;user-select:none;-webkit-user-select:none}
.cnt-btn:hover{background:#7A5C2E;color:#fff}
.cnt-btn:active{background:#C8943A;color:#fff}
.cnt-btn:disabled{opacity:.28;cursor:not-allowed;pointer-events:none}
.cnt-input{width:52px;text-align:center;font-size:15px;font-weight:700;color:#1C1009;background:transparent;border:none;outline:none;font-family:'Inter',sans-serif;padding:0;-moz-appearance:textfield}
.cnt-input::-webkit-outer-spin-button,.cnt-input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}

.basket-wrap{margin:12px 14px 0;border:1.5px solid #EDE4D6;border-radius:14px;overflow:hidden}
.basket-header{background:#1C1009;padding:10px 14px;display:flex;align-items:center;gap:8px}
.basket-title{font-size:12px;font-weight:700;color:#F5E6C8;letter-spacing:.04em;text-transform:uppercase;display:flex;align-items:center;gap:7px;flex:1}
.basket-count{background:#C8943A;color:#fff;font-size:10px;font-weight:700;border-radius:20px;padding:2px 8px}
.basket-changed{font-size:11px;color:rgba(245,230,200,.55);margin-left:auto}
.basket-row{display:flex;align-items:center;padding:9px 14px;border-bottom:1px solid #F0E8DC;background:#fff}
.basket-name{font-size:12px;font-weight:500;color:#1C1009;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.basket-qty{font-size:11px;color:#9E8A72;white-space:nowrap;margin:0 10px}
.basket-price{font-size:13px;font-weight:700;color:#7A5C2E;white-space:nowrap}
.basket-empty{margin:12px 14px 0;padding:14px;background:#FAF6F0;border:1px dashed #DDD0BE;border-radius:14px;text-align:center}

.total-section{background:#FAF6F0;border-top:1.5px solid #EDE4D6}
.total-main-row{padding:11px 14px;display:flex;align-items:center;justify-content:space-between}
.total-lbl{font-size:12px;font-weight:600;color:#9E8A72}
.total-val{font-size:20px;font-weight:700;color:#1C1009}
.total-val span{font-size:12px;font-weight:400;color:#9E8A72;margin-left:3px}
.btn-edit-total{display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:600;color:#7A5C2E;background:rgba(200,148,58,.12);border:1px solid rgba(200,148,58,.3);border-radius:8px;padding:5px 10px;cursor:pointer;touch-action:manipulation;white-space:nowrap}
.btn-edit-total:hover{background:rgba(200,148,58,.22)}
.debt-row{padding:0 14px 11px;display:flex;align-items:center;justify-content:space-between}
.debt-lbl{font-size:11px;color:#9E8A72}
.debt-val{font-size:13px;font-weight:700;color:#e65100}

.icon-circle-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  background-color: #EDE4D6;
  color: #7A5C2E;
  border-radius: 6px;
  font-size: 14px;
  transition: all 0.2s ease;
}

.btn-comment-toggle:hover .icon-circle-wrapper {
  background-color: #C8943A;
  color: #ffffff;
}

.badge-note {
  font-size: 11px;
  font-weight: 700;
  color: #7A5C2E;
  background-color: rgba(200, 148, 58, 0.12);
  padding: 2px 8px;
  border-radius: 20px;
  text-transform: lowercase;
}

.comment-toggle { margin: 12px 14px 0; }
.btn-comment-toggle {
  width: 100%;
  padding: 11px 14px;
  background: #FAF6F0;
  border: 1px solid #EDE4D6;
  border-radius: 12px;
  cursor: pointer;
  font-family: 'Inter', sans-serif;
}
.btn-comment-toggle-lbl {
  font-size: 13px;
  font-weight: 600;
  color: #7A5C2E;
}
.comment-field {
  width: 100%;
  min-height: 72px;
  background: #FAF6F0;
  border: 1.5px solid #EDE4D6;
  border-radius: 12px;
  padding: 10px 12px;
  outline: none;
}
.debt-modal-row{display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid #F0E8DC}
.debt-modal-row:last-of-type{border-bottom:none}
.debt-modal-lbl{font-size:13px;color:#9E8A72}
.debt-modal-val{font-size:15px;font-weight:700;color:#1C1009}
.debt-field-wrap{margin-top:14px}
.debt-field-label{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#9E8A72;font-weight:600;margin-bottom:6px}
.debt-field{width:100%;height:48px;background:#FAF6F0;border:1.5px solid #EDE4D6;border-radius:12px;padding:0 14px;font-family:'Inter',sans-serif;font-size:18px;font-weight:700;color:#1C1009;outline:none;transition:border-color .2s}
.debt-field:focus{border-color:#C8943A}
.debt-result{margin-top:12px;background:#FAF6F0;border-radius:10px;padding:10px 14px;display:flex;justify-content:space-between;align-items:center}
.debt-result-lbl{font-size:12px;color:#9E8A72;font-weight:600}
.debt-result-val{font-size:18px;font-weight:700;color:#e65100}
.debt-result-val.ok{color:#2e7d32}

@media(min-width:600px){
  .scroll-area{max-height:calc(90vh - 62px - 72px)}
}
</style>