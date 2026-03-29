<template>
  <div class="login-wrap">
    <div class="login-app">

      <div class="login-top">
        <img src="/src/assets/images/logo.svg" alt="CoffeeAgent" class="login-logo-img" />
        <div class="login-brand">CoffeeAgent</div>
        <div class="login-tagline">Система обліку торгового агента</div>
      </div>

      <div class="login-card">
        <div class="login-card-title">Введіть ключ доступу</div>
        <div class="login-card-sub">Ключ з 6 символів формату XX-XX-XX</div>

        <div class="lf-key-wrap">
          <input 
            ref="keyInput"
            v-model="displayKey"
            class="lf-key-input"
            type="text"
            placeholder="••  ••  ••"
            autocomplete="off"
            inputmode="numeric"
            spellcheck="false"
            maxlength="8"
            @keyup.enter="submit"
            @input="onInput"
            @paste="onPaste"
          />
          <button class="lf-eye" type="button" @click="showKey = !showKey" title="Показати/приховати ключ">
            <i :class="showKey ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
          </button>
        </div>

        <div class="lf-strength">
          <div
            v-for="i in 3" :key="i"
            class="lf-strength-bar"
            :class="strengthClass(i)"
          ></div>
        </div>

        <Transition name="shake">
          <div v-if="error" class="lf-error">
            <i class="bi bi-shield-x"></i>
            {{ error }}
          </div>
        </Transition>

        <button
          class="lf-btn"
          :class="{ loading: isLoading, ready: secretKey.length === 6 }"
          :disabled="isLoading || secretKey.length !== 6"
          @click="submit"
        >
          <Transition name="swap" mode="out-in">
            <span v-if="isLoading" key="spin" class="lf-spinner"></span>
            <span v-else key="txt" class="lf-btn-inner">
              <i class="bi bi-shield-lock"></i>
              Увійти
            </span>
          </Transition>
        </button>
      </div>

      <div class="login-footer">CoffeeAgent v1.0 · © 2026</div>

    </div>

    <Transition name="toast-slide">
      <div v-if="success" class="lf-toast">
        <i class="bi bi-check2"></i>
        <div class="lf-toast-text">Успішна авторизація</div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router   = useRouter()
const keyInput = ref(null)

const secretKey  = ref('')
const displayKey = ref('')
const showKey    = ref(false)
const error      = ref('')
const success    = ref(false)
const isLoading  = ref(false)

onMounted(() => nextTick(() => keyInput.value?.focus()))

function formatKeyDisplay(rawKey) {
  const clean = rawKey.replace(/\D/g, '').slice(0, 6)
  if (clean.length === 0) return ''
  if (clean.length <= 2) return clean
  if (clean.length <= 4) return `${clean.slice(0, 2)}-${clean.slice(2)}`
  return `${clean.slice(0, 2)}-${clean.slice(2, 4)}-${clean.slice(4, 6)}`
}

function onInput(e) {
  error.value = ''
  const input = e.target.value
  const rawKey = input.replace(/\D/g, '')
  
  secretKey.value = rawKey.slice(0, 6)
  displayKey.value = formatKeyDisplay(secretKey.value)
}

function onPaste(e) {
  e.preventDefault()
  const pasted = e.clipboardData.getData('text')
  const rawKey = pasted.replace(/\D/g, '').slice(0, 6)
  
  secretKey.value = rawKey
  displayKey.value = formatKeyDisplay(rawKey)
}

const strength = computed(() => {
  const l = secretKey.value.length
  if (l === 0) return 0
  if (l <= 2) return 1
  if (l <= 4) return 2
  return 3
})

function strengthClass(bar) {
  if (bar > strength.value) return ''
  const map = ['', 'weak', 'fair', 'strong']
  return map[strength.value] || 'strong'
}

async function submit() {
  error.value = ''
  
  if (secretKey.value.length !== 6) {
    error.value = 'Ключ повинен містити 6 символів'
    return
  }

  isLoading.value = true
  try {
    await authByKey(secretKey.value)
    success.value = true
    
    setTimeout(() => {
      router.push({ name: 'home' })
    }, 1200)
  } catch (e) {
    error.value = e.message || 'Невірний ключ доступу'
    secretKey.value = ''
    displayKey.value = ''
    nextTick(() => keyInput.value?.focus())
  } finally {
    isLoading.value = false
  }
}

function authByKey(key) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const validKeys = ['123456', '654321', '111111']
      
      if (validKeys.includes(key)) {
        resolve({ success: true, token: `token_${key}` })
      } else {
        reject(new Error(`Невірний ключ: "${key}". Спробуйте "123456"`))
      }
    }, 1200)
  })
}
</script>

<style scoped>
.login-wrap { background: #1C1009; min-height: 100dvh; display: flex; align-items: center; justify-content: center; font-family: 'Inter', sans-serif; padding: 24px 16px; }
.login-app { width: 100%; max-width: 400px; display: flex; flex-direction: column; align-items: center; }
.login-top { text-align: center; margin-bottom: 32px; }
.login-logo-img { width: 128px; height: 128px; margin-bottom: 16px; object-fit: contain; }
.login-brand { font-size: 26px; font-weight: 700; color: #F5E6C8; letter-spacing: -.02em; }
.login-tagline { font-size: 12px; color: #7A6445; margin-top: 5px; letter-spacing: .03em; }
.login-card { width: 100%; background: #FAF6F0; border-radius: 24px; padding: 28px 24px 24px; box-shadow: 0 24px 48px rgba(0, 0, 0, .35); }
.login-card-title { font-size: 16px; font-weight: 700; color: #1C1009; margin-bottom: 4px; }
.login-card-sub { font-size: 12px; color: #9E8A72; margin-bottom: 22px; }
.lf-key-wrap { position: relative; display: flex; align-items: center; }
.lf-key-input { width: 100%; height: 54px; background: #fff; border: 1.5px solid #EDE4D6; border-radius: 14px; padding: 0 48px; font-size: 24px; font-family: 'Courier New', monospace; font-weight: 600; color: #1C1009; letter-spacing: .16em; outline: none; text-align: center; transition: border-color .2s, box-shadow .2s; }
.lf-key-input::placeholder { color: #D8CEC0; font-weight: 400; letter-spacing: .08em; font-size: 20px; }
.lf-key-input:focus { border-color: #C8943A; box-shadow: 0 0 0 3px rgba(200, 148, 58, .14); }
.lf-eye { position: absolute; right: 12px; background: none; border: none; color: #BFB09A; cursor: pointer; padding: 6px; display: flex; align-items: center; font-size: 17px; transition: color .15s; }
.lf-eye:hover { color: #7A5C2E; }
.lf-strength { display: flex; gap: 5px; margin-top: 8px; margin-bottom: 18px; }
.lf-strength-bar { flex: 1; height: 3px; border-radius: 99px; background: #EDE4D6; transition: background .25s; }
.lf-strength-bar.weak { background: #e65100; }
.lf-strength-bar.fair { background: #f59e0b; }
.lf-strength-bar.strong { background: #22c55e; }
.lf-error { font-size: 12px; font-weight: 600; color: #e65100; background: #fff3e0; border: 1px solid rgba(230, 81, 0, .2); border-radius: 10px; padding: 10px 14px; margin-bottom: 16px; display: flex; align-items: center; gap: 8px; }
.lf-error i { font-size: 15px; flex-shrink: 0; }
.lf-btn { width: 100%; height: 52px; background: #3A2810; border: none; border-radius: 14px; font-size: 15px; font-weight: 700; font-family: 'Inter', sans-serif; color: rgba(255, 255, 255, .3); display: flex; align-items: center; justify-content: center; cursor: not-allowed; transition: background .2s, color .2s, transform .1s; }
.lf-btn.ready { background: #7A5C2E; color: #fff; cursor: pointer; }
.lf-btn.ready:hover { background: #C8943A; }
.lf-btn.ready:active { transform: scale(.98); }
.lf-btn.loading { pointer-events: none; opacity: .85; }
.lf-btn-inner { display: flex; align-items: center; gap: 8px; }
.lf-spinner { width: 20px; height: 20px; border: 2.5px solid rgba(255, 255, 255, .3); border-top-color: #fff; border-radius: 50%; animation: spin .7s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.lf-toast { position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%); background: linear-gradient(135deg, #3A2810 0%, #2A1F0D 100%); border: 1px solid rgba(200, 148, 58, .3); border-radius: 14px; padding: 14px 24px; box-shadow: 0 12px 40px rgba(0, 0, 0, .5), 0 0 0 1px rgba(200, 148, 58, .2) inset; display: flex; align-items: center; gap: 12px; z-index: 1000; }
.lf-toast i { font-size: 18px; color: #22c55e; flex-shrink: 0; }
.lf-toast-text { font-size: 14px; font-weight: 600; color: #F5E6C8; letter-spacing: -.01em; }
.login-footer { font-size: 11px; color: rgba(245, 230, 200, .2); margin-top: 28px; text-align: center; }
.shake-enter-active { animation: shake .35s ease; }
.shake-leave-active { transition: opacity .2s; }
.shake-leave-to { opacity: 0; }
@keyframes shake { 0%, 100% { transform: translateX(0); } 20% { transform: translateX(-6px); } 40% { transform: translateX(6px); } 60% { transform: translateX(-4px); } 80% { transform: translateX(4px); } }
.swap-enter-active, .swap-leave-active { transition: opacity .15s, transform .15s; }
.swap-enter-from { opacity: 0; transform: scale(.85); }
.swap-leave-to { opacity: 0; transform: scale(.85); }
.toast-slide-enter-active { animation: slideUp .4s cubic-bezier(.34, 1.56, .64, 1); }
.toast-slide-leave-active { animation: slideDown .3s ease; }
@keyframes slideUp { from { opacity: 0; transform: translateX(-50%) translateY(100px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }
@keyframes slideDown { from { opacity: 1; transform: translateX(-50%) translateY(0); } to { opacity: 0; transform: translateX(-50%) translateY(100px); } }
</style>