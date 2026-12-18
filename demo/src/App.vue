<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { categories, foundations } from './data/catalog';
import { themeState, resetTheme } from './composables/useTheme';

const route = useRoute();
const navOpen = ref(false);

watch(
  () => route.fullPath,
  () => {
    navOpen.value = false;
  },
);
</script>

<template>
  <div class="demo-shell">
    <aside class="demo-sidebar" :class="{ 'demo-sidebar--open': navOpen }" aria-label="站点导航">
      <router-link to="/" class="demo-brand">
        <span class="demo-brand__mark"><span class="m3e-icon">deployed_code</span></span>
        <span class="demo-brand__text">
          <span class="demo-brand__name">Gles Expressive</span>
          <span class="demo-brand__sub">Material 3 Expressive · Web</span>
        </span>
      </router-link>

      <nav class="demo-nav">
        <div class="demo-nav__group">
          <p class="demo-nav__title">开始</p>
          <router-link to="/" class="demo-nav__link" exact-active-class="demo-nav__link--active">
            <span class="m3e-icon">home</span><span>首页</span>
          </router-link>
          <router-link to="/migrations" class="demo-nav__link" active-class="demo-nav__link--active">
            <span class="m3e-icon">swap_horiz</span><span>迁移指南</span>
          </router-link>
          <router-link to="/traceability" class="demo-nav__link" active-class="demo-nav__link--active">
            <span class="m3e-icon">fact_check</span><span>规范溯源</span>
          </router-link>
        </div>

        <div class="demo-nav__group">
          <p class="demo-nav__title">基础规范</p>
          <router-link
            v-for="f in foundations"
            :key="f.id"
            :to="`/foundations/${f.id}`"
            class="demo-nav__link"
            active-class="demo-nav__link--active"
          >
            <span class="m3e-icon">{{ f.icon }}</span><span>{{ f.title }}</span>
          </router-link>
        </div>

        <div v-for="group in categories" :key="group.category" class="demo-nav__group">
          <p class="demo-nav__title">{{ group.category }}（{{ group.items.length }}）</p>
          <router-link
            v-for="c in group.items"
            :key="c.id"
            :to="c.demoRoute"
            class="demo-nav__link"
            active-class="demo-nav__link--active"
          >
            <span>{{ c.name_zh }}</span>
            <span v-if="c.status === 'Legacy'" class="demo-nav__tag">Legacy</span>
          </router-link>
        </div>
      </nav>
    </aside>

    <div v-if="navOpen" class="demo-scrim" @click="navOpen = false"></div>

    <div class="demo-main">
      <header class="demo-topbar">
        <button
          type="button"
          class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm demo-menu-btn"
          aria-label="打开导航"
          :aria-expanded="navOpen"
          @click="navOpen = !navOpen"
        >
          <span class="m3e-icon">menu</span>
        </button>
        <div class="demo-topbar__title">Material 3 Expressive Web 组件库 · 文档与演示</div>
        <div class="demo-controls" aria-label="主题与显示设置">
          <label class="demo-control">
            <span>主题</span>
            <select v-model="themeState.theme" aria-label="主题">
              <option value="system">跟随系统</option>
              <option value="light">浅色</option>
              <option value="dark">深色</option>
            </select>
          </label>
          <label class="demo-control">
            <span>对比度</span>
            <select v-model="themeState.contrast" aria-label="对比度">
              <option value="standard">标准</option>
              <option value="medium">中</option>
              <option value="high">高</option>
            </select>
          </label>
          <label class="demo-control">
            <span>动效</span>
            <select v-model="themeState.motion" aria-label="动效方案">
              <option value="expressive">Expressive</option>
              <option value="standard">Standard</option>
            </select>
          </label>
          <label class="demo-control">
            <span>方向</span>
            <select v-model="themeState.direction" aria-label="书写方向">
              <option value="ltr">LTR</option>
              <option value="rtl">RTL</option>
            </select>
          </label>
          <label class="demo-control">
            <span>减弱动效</span>
            <input v-model="themeState.reducedMotion" type="checkbox" aria-label="减弱动效" />
          </label>
          <button type="button" class="doc-link" title="恢复默认设置" @click="resetTheme">
            <span class="m3e-icon">restart_alt</span>
          </button>
        </div>
      </header>

      <main class="demo-content">
        <router-view />
      </main>
    </div>
  </div>
</template>
