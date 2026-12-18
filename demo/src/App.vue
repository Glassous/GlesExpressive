<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { categories, foundations, components, specOf } from './data/catalog';
import { themeState, resetTheme } from './composables/useTheme';
import { showSnackbar } from '@gles/m3e';

const route = useRoute();
const router = useRouter();
const navOpen = ref(false);

const settingsDialog = ref<HTMLDialogElement | null>(null);
const searchWrap = ref<HTMLElement | null>(null);
const searchInput = ref<HTMLInputElement | null>(null);
const query = ref('');
const searchFocused = ref(false);

const themeOptions = [
  { value: 'system', label: '跟随系统', icon: 'brightness_auto' },
  { value: 'light', label: '浅色', icon: 'light_mode' },
  { value: 'dark', label: '深色', icon: 'dark_mode' },
] as const;
const contrastOptions = [
  { value: 'standard', label: '标准', icon: 'contrast' },
  { value: 'medium', label: '中等', icon: 'contrast' },
  { value: 'high', label: '高对比', icon: 'contrast' },
] as const;
const motionOptions = [
  { value: 'expressive', label: 'Expressive', icon: 'animation' },
  { value: 'standard', label: 'Standard', icon: 'slow_motion_video' },
] as const;
const directionOptions = [
  { value: 'ltr', label: 'LTR', icon: 'format_indent_increase' },
  { value: 'rtl', label: 'RTL', icon: 'format_indent_decrease' },
] as const;

const pageTitle = computed(() => {
  const p = route.path;
  if (p === '/') return '概览';
  if (p === '/migrations') return '迁移指南';
  if (p === '/traceability') return '规范溯源';
  if (p.startsWith('/foundations/')) {
    const id = p.slice('/foundations/'.length);
    return foundations.find((f) => f.id === id)?.title ?? '基础规范';
  }
  if (p.startsWith('/components/')) {
    const id = p.slice('/components/'.length);
    return specOf(id)?.name_zh ?? '组件';
  }
  return 'Gles Expressive';
});

interface QuickItem {
  to: string;
  label: string;
  kind: string;
  icon: string;
  keywords: string;
}

const quickIndex: QuickItem[] = [
  { to: '/', label: '首页', kind: '开始', icon: 'home', keywords: 'home 概览 overview 首页' },
  { to: '/migrations', label: '迁移指南', kind: '开始', icon: 'swap_horiz', keywords: 'migration 迁移 legacy' },
  { to: '/traceability', label: '规范溯源', kind: '开始', icon: 'fact_check', keywords: 'trace 溯源 对比度' },
  ...foundations.map((f) => ({
    to: `/foundations/${f.id}`,
    label: f.title,
    kind: '基础规范',
    icon: f.icon,
    keywords: `${f.title} ${f.en} ${f.id}`,
  })),
  ...components.map((c) => ({
    to: c.demoRoute,
    label: c.name_zh,
    kind: c.category,
    icon: 'widgets',
    keywords: `${c.name_zh} ${c.name_en} ${c.id} ${c.composeApis.join(' ')}`,
  })),
];

const quickResults = computed(() => {
  const q = query.value.trim().toLowerCase();
  if (!q) return [];
  return quickIndex
    .filter((item) => item.keywords.toLowerCase().includes(q) || item.label.toLowerCase().includes(q))
    .slice(0, 8);
});

const showQuick = computed(() => searchFocused.value && query.value.trim().length > 0);

function navigateQuick(to: string) {
  query.value = '';
  searchFocused.value = false;
  router.push(to);
}

function goFirst() {
  const first = quickResults.value[0];
  if (first) navigateQuick(first.to);
}

function clearSearch() {
  query.value = '';
  searchInput.value?.focus();
}

function onDocClick(ev: MouseEvent) {
  if (!searchWrap.value?.contains(ev.target as Node)) searchFocused.value = false;
  if (ev.target === settingsDialog.value) closeSettings();
}

function openSettings() {
  const d = settingsDialog.value;
  if (!d) return;
  if (typeof d.showModal === 'function') d.showModal();
  else d.setAttribute('open', '');
}

function closeSettings() {
  const d = settingsDialog.value;
  if (!d) return;
  if (typeof d.close === 'function' && d.open) d.close();
  else d.removeAttribute('open');
}

function onReset() {
  resetTheme();
  showSnackbar({ message: '已恢复默认外观与偏好', icon: 'restart_alt', closeButton: true, duration: 2600 });
}

watch(
  () => route.fullPath,
  () => {
    navOpen.value = false;
    searchFocused.value = false;
    query.value = '';
    nextTick(() => {
      document.querySelector('.demo-content')?.scrollTo?.({ top: 0 });
    });
  },
);

onMounted(() => document.addEventListener('click', onDocClick));
onBeforeUnmount(() => document.removeEventListener('click', onDocClick));
</script>

<template>
  <div class="demo-shell">
    <aside class="demo-sidebar" :class="{ 'demo-sidebar--open': navOpen }" aria-label="站点导航">
      <router-link to="/" class="demo-brand" aria-label="Gles Expressive 首页">
        <span class="demo-brand__mark"><span class="m3e-icon">deployed_code</span></span>
        <span class="demo-brand__text">
          <span class="demo-brand__name">Gles Expressive</span>
          <span class="demo-brand__sub">Material 3 Expressive · Web</span>
        </span>
      </router-link>

      <nav class="m3e-nav-rail demo-nav-rail" data-m3e-expanded aria-label="文档导航">
        <div class="demo-nav__group">
          <p class="demo-nav__title">开始</p>
          <router-link to="/" class="m3e-nav-rail__item" exact-active-class="m3e-nav-rail__item--active">
            <span class="m3e-nav-rail__indicator"><span class="m3e-icon" aria-hidden="true">home</span></span>
            <span class="m3e-nav-rail__label">首页</span>
          </router-link>
          <router-link to="/migrations" class="m3e-nav-rail__item" active-class="m3e-nav-rail__item--active">
            <span class="m3e-nav-rail__indicator"><span class="m3e-icon" aria-hidden="true">swap_horiz</span></span>
            <span class="m3e-nav-rail__label">迁移指南</span>
          </router-link>
          <router-link to="/traceability" class="m3e-nav-rail__item" active-class="m3e-nav-rail__item--active">
            <span class="m3e-nav-rail__indicator"><span class="m3e-icon" aria-hidden="true">fact_check</span></span>
            <span class="m3e-nav-rail__label">规范溯源</span>
          </router-link>
        </div>

        <div class="demo-nav__group">
          <p class="demo-nav__title">基础规范</p>
          <router-link
            v-for="f in foundations"
            :key="f.id"
            :to="`/foundations/${f.id}`"
            class="m3e-nav-rail__item"
            active-class="m3e-nav-rail__item--active"
          >
            <span class="m3e-nav-rail__indicator"><span class="m3e-icon" aria-hidden="true">{{ f.icon }}</span></span>
            <span class="m3e-nav-rail__label">{{ f.title }}</span>
          </router-link>
        </div>

        <div v-for="group in categories" :key="group.category" class="demo-nav__group">
          <p class="demo-nav__title">{{ group.category }} <span class="demo-nav__count">{{ group.items.length }}</span></p>
          <router-link
            v-for="c in group.items"
            :key="c.id"
            :to="c.demoRoute"
            class="m3e-nav-rail__item"
            active-class="m3e-nav-rail__item--active"
          >
            <span class="m3e-nav-rail__indicator"><span class="m3e-icon" aria-hidden="true">{{ c.status === 'Legacy' ? 'history' : 'widgets' }}</span></span>
            <span class="m3e-nav-rail__label">{{ c.name_zh }}</span>
            <span v-if="c.status === 'Legacy'" class="demo-nav__tag">Legacy</span>
          </router-link>
        </div>
      </nav>

      <div class="demo-sidebar__footer">
        <span class="m3e-chip m3e-chip--assist demo-version-chip">
          <span class="m3e-icon m3e-chip__leading" aria-hidden="true">verified</span>
          Compose M3 1.5.0
        </span>
      </div>
    </aside>

    <div v-if="navOpen" class="demo-scrim" @click="navOpen = false"></div>

    <div class="demo-main">
      <header class="m3e-app-bar m3e-app-bar--small demo-topbar">
        <div class="m3e-app-bar__row demo-topbar__row">
          <button
            type="button"
            class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-app-bar__leading demo-menu-btn"
            aria-label="打开导航"
            :aria-expanded="navOpen"
            @click="navOpen = !navOpen"
          >
            <span class="m3e-icon" aria-hidden="true">{{ navOpen ? 'menu_open' : 'menu' }}</span>
          </button>

          <div class="m3e-app-bar__title demo-topbar__title">{{ pageTitle }}</div>

          <div ref="searchWrap" class="demo-search-wrap">
            <div class="m3e-search-bar demo-search">
              <div class="m3e-search-bar__bar">
                <button
                  type="button"
                  class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-search-bar__leading"
                  aria-label="搜索"
                  @click="searchInput?.focus()"
                >
                  <span class="m3e-icon" aria-hidden="true">search</span>
                </button>
                <input
                  ref="searchInput"
                  v-model="query"
                  class="m3e-search-bar__input"
                  type="search"
                  placeholder="搜索组件与规范…"
                  aria-label="搜索组件与规范"
                  autocomplete="off"
                  @focus="searchFocused = true"
                  @keydown.enter.prevent="goFirst"
                  @keydown.esc="clearSearch"
                />
                <button
                  v-if="query"
                  type="button"
                  class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-search-bar__trailing"
                  aria-label="清除搜索"
                  @click="clearSearch"
                >
                  <span class="m3e-icon" aria-hidden="true">close</span>
                </button>
              </div>
            </div>

            <div v-if="showQuick" class="m3e-menu demo-quick-menu" role="listbox" aria-label="搜索结果">
              <button
                v-for="item in quickResults"
                :key="item.to"
                type="button"
                class="m3e-menu__item"
                role="option"
                @click="navigateQuick(item.to)"
              >
                <span class="m3e-icon m3e-menu__icon" aria-hidden="true">{{ item.icon }}</span>
                <span class="m3e-menu__label">{{ item.label }}</span>
                <span class="m3e-menu__trailing">{{ item.kind }}</span>
              </button>
              <p v-if="!quickResults.length" class="demo-quick-menu__empty">未找到匹配的组件或规范</p>
            </div>
          </div>

          <div class="m3e-app-bar__actions demo-actions">
            <button
              type="button"
              class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm"
              data-m3e="tooltip"
              data-m3e-tooltip="外观与偏好设置"
              data-m3e-placement="bottom"
              aria-label="外观与偏好设置"
              @click="openSettings"
            >
              <span class="m3e-icon" aria-hidden="true">tune</span>
            </button>
          </div>
        </div>
      </header>

      <main class="demo-content">
        <router-view />
      </main>
    </div>

    <dialog ref="settingsDialog" class="m3e-dialog demo-settings" aria-labelledby="demo-settings-title">
      <div class="m3e-dialog__content">
        <h2 id="demo-settings-title" class="m3e-dialog__headline">外观与偏好</h2>
        <p class="m3e-dialog__supporting">
          主题、对比度、动效方案与书写方向会即时作用于整个文档站，并自动保存到本地。
        </p>

        <div class="demo-settings__group">
          <p class="demo-settings__label">主题</p>
          <div class="demo-chip-row" role="group" aria-label="主题">
            <button
              v-for="opt in themeOptions"
              :key="opt.value"
              type="button"
              class="m3e-chip m3e-chip--filter"
              :aria-pressed="themeState.theme === opt.value"
              @click="themeState.theme = opt.value"
            >
              <span class="m3e-icon m3e-chip__leading" aria-hidden="true">check</span>{{ opt.label }}
            </button>
          </div>
        </div>

        <div class="demo-settings__group">
          <p class="demo-settings__label">对比度</p>
          <div class="demo-chip-row" role="group" aria-label="对比度">
            <button
              v-for="opt in contrastOptions"
              :key="opt.value"
              type="button"
              class="m3e-chip m3e-chip--filter"
              :aria-pressed="themeState.contrast === opt.value"
              @click="themeState.contrast = opt.value"
            >
              <span class="m3e-icon m3e-chip__leading" aria-hidden="true">check</span>{{ opt.label }}
            </button>
          </div>
        </div>

        <div class="demo-settings__group">
          <p class="demo-settings__label">动效方案</p>
          <div class="demo-chip-row" role="group" aria-label="动效方案">
            <button
              v-for="opt in motionOptions"
              :key="opt.value"
              type="button"
              class="m3e-chip m3e-chip--filter"
              :aria-pressed="themeState.motion === opt.value"
              @click="themeState.motion = opt.value"
            >
              <span class="m3e-icon m3e-chip__leading" aria-hidden="true">check</span>{{ opt.label }}
            </button>
          </div>
        </div>

        <div class="demo-settings__group">
          <p class="demo-settings__label">书写方向</p>
          <div class="demo-chip-row" role="group" aria-label="书写方向">
            <button
              v-for="opt in directionOptions"
              :key="opt.value"
              type="button"
              class="m3e-chip m3e-chip--filter"
              :aria-pressed="themeState.direction === opt.value"
              @click="themeState.direction = opt.value"
            >
              <span class="m3e-icon m3e-chip__leading" aria-hidden="true">check</span>{{ opt.label }}
            </button>
          </div>
        </div>

        <div class="demo-settings__switch-row">
          <div>
            <p class="demo-settings__label">减弱动效</p>
            <p class="demo-settings__hint">停止无限循环动画与形变动画，加载指示器停留在静态初始形状。</p>
          </div>
          <label class="m3e-switch">
            <input v-model="themeState.reducedMotion" class="m3e-switch__input" type="checkbox" aria-label="减弱动效" />
            <span class="m3e-switch__track">
              <span class="m3e-switch__handle">
                <span class="m3e-icon m3e-switch__icon m3e-switch__icon--off" aria-hidden="true">close</span>
                <span class="m3e-icon m3e-switch__icon m3e-switch__icon--on" aria-hidden="true">check</span>
              </span>
            </span>
          </label>
        </div>

        <div class="m3e-dialog__actions">
          <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm" @click="onReset">
            <span class="m3e-icon" aria-hidden="true">restart_alt</span>恢复默认
          </button>
          <button type="button" class="m3e-btn m3e-btn--filled m3e-btn--sm" @click="closeSettings">完成</button>
        </div>
      </div>
    </dialog>
  </div>
</template>
