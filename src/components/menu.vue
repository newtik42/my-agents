<template>
    <div v-if="modelValue" class="offcanvas offcanvas-end show d-block"
         style="max-width:280px;visibility:visible">
      <div class="offcanvas-header offcanvas-hdr">
        <h6 class="offcanvas-ttl">
          <i class="bi bi-person-badge me-2"></i>Меню агента
        </h6>
        <button class="btn-close oc-close" @click="$emit('update:modelValue', false)"></button>
      </div>
      <div class="offcanvas-body p-0">
        <div class="list-group list-group-flush">
          <button
            v-for="m in menuItems"
            :key="m.label"
            @click="navigate(m)"
            class="list-group-item list-group-item-action d-flex align-items-center gap-2 py-3"
            :class="m.cls"
          >
            <i :class="'bi ' + m.icon" style="color:#C8943A"></i>{{ m.label }}
          </button>
        </div>
      </div>
    </div>
    <div v-if="modelValue" class="offcanvas-backdrop fade show"
         @click="$emit('update:modelValue', false)"></div>
  </template>
  
  <script setup>
  import { useRouter } from 'vue-router'
  
  defineProps({ modelValue: Boolean })
  const emit = defineEmits(['update:modelValue'])
  
  const router = useRouter()
  
  const menuItems = [
    { icon: 'bi-house',           label: 'Головна',            route: 'home' },
    { icon: 'bi-geo-alt',         label: 'Мій маршрут',        route: null },
    { icon: 'bi-journal-text',    label: 'Журнал відвідувань', route: null },
    { icon: 'bi-bar-chart',       label: 'Мій склад',         route: 'warehouse' },
    { icon: 'bi-gear',            label: 'Налаштування',       route: null },
    { icon: 'bi-box-arrow-right', label: 'Вийти',              route: 'auth', cls: 'text-danger' },
  ]
  
  function navigate(m) {
    emit('update:modelValue', false)
    if (m.route) router.push({ name: m.route })
  }
  </script>