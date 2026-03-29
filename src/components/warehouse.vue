<template>

  <div class="topbar">
    <div class="topbar-row">
      <button class="btn-back-top" @click="router.back()">
        <i class="bi bi-chevron-left"></i>
      </button>

      <div class="avatar">АМ</div>

      <div>
        <div class="agent-name">Андрій Мороз</div>
        <div class="agent-role">Торговий агент · ID #0042</div>
      </div>

      <button class="menu-btn" @click="showMenu = true">
        <i class="bi bi-list"></i>
      </button>

    </div>
  </div>

  <div class="search-wrap">

    <div class="filter-row">

      <button v-for="f in catFilters" :key="f.key" class="filter-tab" :class="{ active: activeCat === f.key }"
        @click="activeCat = f.key">

        {{ f.label }}

        <span class="filter-tab-count">
          {{ catCount(f.key) }}
        </span>

      </button>

    </div>

  </div>

  <div class="scroll-area">
    <div v-if="filteredItems.length">
      <div v-for="item in filteredItems" :key="item.id" class="wh-card">
        <div class="wh-body">
          <div class="wh-name">
            {{ item.name }}
          </div>
          <div class="wh-cat">
            {{ item.cat }}
          </div>
        </div>

        <div class="wh-qty-box">
          <div class="wh-qty">
            {{ item.qty.toLocaleString('uk') }}
          </div>
          <div class="wh-unit">
            {{ item.unit }}
          </div>
        </div>

      </div>
   </div>

    <div v-else class="empty-state">
      <div class="empty-icon">
        <i class="bi bi-box"></i>
      </div>

      <div class="empty-title">
        Немає позицій
      </div>
    </div>
  </div>

  <AgentMenu v-model="showMenu" />

</template>

<script setup>

import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import AgentMenu from './menu.vue'

const router = useRouter()

function goTo(route) {
  router.push(route)
}

const showMenu = ref(false)
const activeCat = ref('all')

const items = ref([
  { id: 1, name: 'Паперові стаканчики 250мл', cat: 'Стаканчики', qty: 1, unit: 'шт' },
  { id: 2, name: 'Паперові стаканчики 350мл', cat: 'Стаканчики', qty: 2, unit: 'шт' },
])

const catFilters = [
  { key: 'all', label: 'Всі' },
  { key: 'Стаканчики', label: 'Стаканчики' },
]

function catCount(key) {

  if (key === 'all') {
    return items.value.length
  }

  let count = 0

  for (let i = 0; i < items.value.length; i++) {
    if (items.value[i].cat === key) {
      count++
    }
  }

  return count
}

const filteredItems = computed(function () {

  if (activeCat.value === 'all') {
    return items.value
  }

  const result = []

  for (let i = 0; i < items.value.length; i++) {

    if (items.value[i].cat === activeCat.value) {
      result.push(items.value[i])
    }

  }

  return result

})

</script>

<style scoped>
.search-wrap{padding:12px 14px 6px;background:#fff;border-bottom:1px solid #F0E8DC;}
.filter-row{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;}
.filter-row::-webkit-scrollbar{display:none;}
.filter-tab{flex-shrink:0;height:32px;padding:0 12px;border-radius:20px;border:1.5px solid #EDE4D6;background:#fff;font-size:12px;font-weight:600;color:#9E8A72;display:flex;align-items:center;gap:6px;cursor:pointer;transition:.15s;}
.filter-tab.active{background:#7A5C2E;border-color:#7A5C2E;color:#fff;}
.filter-tab-count{background:rgba(0,0,0,.08);border-radius:10px;padding:0 6px;font-size:10px;font-weight:700;}
.scroll-area{padding-top:12px;}
.wh-card{margin:0 14px 10px;background:#fff;border:1.5px solid #EDE4D6;border-radius:16px;padding:14px 16px;display:flex;align-items:center;gap:12px;}
.wh-body{flex:1;min-width:0;}
.wh-name{font-size:14px;font-weight:700;color:#1C1009;margin-bottom:3px;}
.wh-cat{font-size:11px;font-weight:600;color:#9E8A72;}
.wh-qty-box{min-width:82px;background:#F7F2EA;border:1.5px solid #E6D8C4;border-radius:12px;padding:6px 8px;text-align:center;}
.wh-qty{font-size:20px;font-weight:800;color:#7A5C2E;line-height:1;}
.wh-unit{font-size:10px;font-weight:700;color:#C8943A;margin-top:2px;text-transform:uppercase;letter-spacing:.5px;}
.empty-state{padding:50px 20px;text-align:center;}
.empty-icon{font-size:40px;color:#EDE4D6;margin-bottom:10px;}
</style>