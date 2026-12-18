<script setup lang="ts">
import { computed, ref } from 'vue';
import { docsMap } from '../../data';
import { specOf } from '../../data/catalog';
import ExampleBlock from './ExampleBlock.vue';
import { showSnackbar } from '@gles/m3e';

const props = defineProps<{ id: string }>();
const doc = computed(() => docsMap[props.id]);
const spec = computed(() => specOf(props.id));
const copied = ref(false);

const statusClass = computed(() => {
  const s = spec.value?.status ?? '';
  if (s === 'Legacy') return 'm3e-chip m3e-chip--assist doc-status-chip doc-status-chip--legacy';
  if (s.includes('设计规范')) return 'm3e-chip m3e-chip--assist doc-status-chip doc-status-chip--spec';
  return 'm3e-chip m3e-chip--assist doc-status-chip';
});

async function copyCode() {
  if (!doc.value) return;
  try {
    await navigator.clipboard.writeText(doc.value.code);
    copied.value = true;
    showSnackbar({ message: '代码已复制到剪贴板', icon: 'check_circle', duration: 2200 });
    window.setTimeout(() => (copied.value = false), 1600);
  } catch {
    copied.value = false;
    showSnackbar({ message: '复制失败，请手动选择代码复制', icon: 'error', duration: 2600 });
  }
}
</script>

<template>
  <div v-if="doc && spec" class="doc-page">
    <header class="doc-header">
      <div class="doc-breadcrumb">
        <router-link to="/">首页</router-link>
        <span>/</span>
        <span>组件</span>
        <span>/</span>
        <span>{{ spec.category }}</span>
      </div>
      <div class="doc-title-row">
        <h1 class="doc-title">{{ spec.name_zh }}</h1>
        <span class="doc-title__en">{{ spec.name_en }}</span>
        <span :class="statusClass">{{ spec.status }}</span>
      </div>
      <p class="doc-lead">{{ doc.lead }}</p>
      <div class="doc-links">
        <a class="m3e-btn m3e-btn--outlined m3e-btn--xs" :href="spec.specUrl" target="_blank" rel="noopener noreferrer">
          <span class="m3e-icon" aria-hidden="true">open_in_new</span>
          <span>m3.material.io 官方规范</span>
        </a>
        <a class="m3e-btn m3e-btn--outlined m3e-btn--xs" href="#tokens">
          <span class="m3e-icon" aria-hidden="true">tune</span>
          <span>令牌与尺寸</span>
        </a>
        <a class="m3e-btn m3e-btn--outlined m3e-btn--xs" href="#trace">
          <span class="m3e-icon" aria-hidden="true">fact_check</span>
          <span>实现溯源</span>
        </a>
      </div>
    </header>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">lightbulb</span><span>用途与选型</span></h2>
      <ul class="doc-list">
        <li v-for="(item, i) in doc.usage" :key="i">{{ item }}</li>
      </ul>
    </section>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">widgets</span><span>变体与交互示例</span></h2>
      <ExampleBlock v-for="(ex, i) in doc.examples" :key="i" :example="ex" />
    </section>

    <section v-if="doc.anatomy && doc.anatomy.length" class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">account_tree</span><span>结构与用法要点</span></h2>
      <ul class="doc-list">
        <li v-for="(item, i) in doc.anatomy" :key="i">{{ item }}</li>
      </ul>
    </section>

    <section id="tokens" class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">tune</span><span>尺寸与令牌</span></h2>
      <div v-if="doc.tokens && doc.tokens.length" class="doc-table-wrap">
        <table class="doc-table">
          <thead>
            <tr><th>项目</th><th>令牌 / 属性</th><th>官方值 / 说明</th></tr>
          </thead>
          <tbody>
            <tr v-for="(row, i) in doc.tokens" :key="i">
              <td>{{ row.label }}</td>
              <td><code>{{ row.token }}</code></td>
              <td class="doc-value">{{ row.value }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-else class="or-note">该组件族的令牌直接来自下方“实现溯源”所列官方 Token 文件，CSS 变量已在库内按角色命名（--m3e-*）。</p>
    </section>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">accessibility_new</span><span>无障碍与键盘</span></h2>
      <ul class="doc-list">
        <li v-for="(item, i) in doc.a11y" :key="i">{{ item }}</li>
      </ul>
    </section>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">rule</span><span>Do &amp; Don't</span></h2>
      <div class="do-dont-grid">
        <div class="m3e-card m3e-card--filled do-dont do-dont--do">
          <div class="do-dont__head"><span class="m3e-icon">check_circle</span><span>推荐做法</span></div>
          <ul><li v-for="(item, i) in doc.dos" :key="i">{{ item }}</li></ul>
        </div>
        <div class="m3e-card m3e-card--filled do-dont do-dont--dont">
          <div class="do-dont__head"><span class="m3e-icon">cancel</span><span>避免做法</span></div>
          <ul><li v-for="(item, i) in doc.donts" :key="i">{{ item }}</li></ul>
        </div>
      </div>
    </section>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">code</span><span>代码示例</span></h2>
      <div class="code-block">
        <div class="code-block__bar">
          <span>HTML + 初始化</span>
          <button type="button" class="m3e-btn m3e-btn--text m3e-btn--xs code-copy" @click="copyCode">
            <span class="m3e-icon" aria-hidden="true">{{ copied ? 'check' : 'content_copy' }}</span>
            <span>{{ copied ? '已复制' : '复制代码' }}</span>
          </button>
        </div>
        <pre>{{ doc.code }}</pre>
      </div>
      <p class="or-note">引入包后调用一次即可启用全部行为（幂等）：<code>import '@gles/m3e/style.css'; import { initM3E } from '@gles/m3e'; initM3E(document.body);</code></p>
    </section>

    <section v-if="doc.legacyExample || spec.migration" class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">history</span><span>淘汰与替代（Legacy）</span></h2>
      <div v-if="spec.migration" class="callout">
        <strong>{{ spec.migration.deprecated }}</strong> 在 M3E 中不再推荐 → 请改用 <strong>{{ spec.migration.replacement }}</strong>。
        <template v-if="spec.migration.legacyCss"> 淘汰样式保留在 <code>@gles/m3e/legacy.css</code>（{{ spec.migration.legacyCss }}，类名前缀 <code>m3e-legacy-*</code>）。</template>
      </div>
      <ExampleBlock v-if="doc.legacyExample" :example="doc.legacyExample" />
    </section>

    <section id="trace" class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">fact_check</span><span>实现溯源与 Web 说明</span></h2>
      <div class="doc-table-wrap">
        <table class="doc-table">
          <tbody>
            <tr><th>官方目录</th><td><a :href="spec.specUrl" target="_blank" rel="noopener noreferrer">{{ spec.name_en }}</a>（{{ spec.category }}）</td></tr>
            <tr><th>Compose API</th><td>{{ spec.composeApis.length ? spec.composeApis.join('、') : '（1.5.0 无对应 API，按设计规范实现）' }}</td></tr>
            <tr><th>令牌源</th><td>{{ spec.tokenSources.length ? spec.tokenSources.join('、') : '—（设计规范 + 共享令牌）' }}</td></tr>
            <tr><th>库文件（CSS）</th><td><code v-for="c in spec.css" :key="c" style="margin-inline-end: 8px">library/src/styles/{{ c }}</code></td></tr>
            <tr><th>行为（JS）</th><td><code v-for="j in spec.js" :key="j" style="margin-inline-end: 8px">data-m3e="{{ j }}"</code><span v-if="!spec.js.length">—（纯 CSS）</span></td></tr>
          </tbody>
        </table>
      </div>
      <p class="or-note">{{ spec.webNotes }}</p>
      <p v-if="doc.webNote" class="or-note">{{ doc.webNote }}</p>
    </section>
  </div>
  <div v-else class="doc-page">
    <h1 class="doc-title">未找到组件：{{ id }}</h1>
    <p class="or-note">请检查 components.json 与 docsMap 是否包含该组件。</p>
  </div>
</template>
