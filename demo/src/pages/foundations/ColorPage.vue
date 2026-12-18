<script setup lang="ts">
import { computed, ref } from 'vue';
import lock from '../../../../library/spec/token-lock.json';

interface ColorLock {
  color: {
    light: { standard: Record<string, string>; medium: Record<string, string>; high: Record<string, string> };
    dark: { standard: Record<string, string>; medium: Record<string, string>; high: Record<string, string> };
  };
  colorGeneration?: { seed?: string; algorithm?: string };
}

const data = lock as unknown as ColorLock;
const kebab = (s: string) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const mode = ref<'light' | 'dark'>('light');
const contrast = ref<'standard' | 'medium' | 'high'>('standard');

const roles = Object.keys(data.color.light.standard);
const palette = computed(() => data.color[mode.value][contrast.value]);

const groups = computed(() => {
  const isSurfaceLike = (r: string) => /^(surface|onSurface|outline|inverse|scrim)/i.test(r);
  const isError = (r: string) => /^error|^onError/i.test(r);
  const isSecondary = (r: string) => /^secondary|^onSecondary/i.test(r);
  const isTertiary = (r: string) => /^tertiary|^onTertiary/i.test(r);
  const isPrimary = (r: string) => /^primary|^onPrimary|^surfaceTint/i.test(r);
  const result = [
    { title: 'Primary（主色）', roles: roles.filter(isPrimary) },
    { title: 'Secondary（次强调）', roles: roles.filter(isSecondary) },
    { title: 'Tertiary（第三强调）', roles: roles.filter(isTertiary) },
    { title: 'Error（错误）', roles: roles.filter(isError) },
    { title: 'Surface / Outline / Inverse（表面与轮廓）', roles: roles.filter(isSurfaceLike) },
  ];
  const covered = new Set(result.flatMap((g) => g.roles));
  const rest = roles.filter((r) => !covered.has(r));
  if (rest.length) result.push({ title: '其他', roles: rest });
  return result;
});

const schemes = [
  { id: 'light-standard', label: 'light · standard' },
  { id: 'light-medium', label: 'light · medium' },
  { id: 'light-high', label: 'light · high' },
  { id: 'dark-standard', label: 'dark · standard' },
  { id: 'dark-medium', label: 'dark · medium' },
  { id: 'dark-high', label: 'dark · high' },
];
</script>

<template>
  <div class="doc-page">
    <header class="doc-header">
      <div class="doc-breadcrumb"><router-link to="/">首页</router-link><span>/</span><span>基础规范</span><span>/</span><span>色彩</span></div>
      <div class="doc-title-row">
        <h1 class="doc-title">色彩</h1>
        <span class="doc-title__en">Color</span>
        <span class="doc-badge">48 角色 × 6 套方案</span>
      </div>
      <p class="doc-lead">
        颜色系统由 48 个语义角色组成，按 light / dark 与 standard / medium / high 对比度生成 6 套配色。standard 逐角色取自 Compose 1.5.0 的
        <code>ColorLightTokens.kt</code> / <code>ColorDarkTokens.kt</code>（并应用 <code>expressiveLightColorScheme()</code> 的 on*Container 覆盖）；
        medium / high 由官方 <code>@material/material-color-utilities@0.4.0</code> 的 <code>SchemeExpressive</code>（种子 #6750A4、Spec 2025、phone）生成。
      </p>
      <div class="doc-links">
        <a class="doc-link" href="https://m3.material.io/styles/color/overview" target="_blank" rel="noopener noreferrer"><span class="m3e-icon">open_in_new</span><span>官方色彩规范</span></a>
        <router-link to="/traceability" class="doc-link"><span class="m3e-icon">contrast</span><span>对比度校验报告</span></router-link>
      </div>
    </header>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">tune</span><span>属性切换（查看色值对照）</span></h2>
      <div class="doc-card" style="display:flex; flex-wrap:wrap; gap:12px; align-items:center">
        <label class="demo-control">
          <span>色值基准主题</span>
          <select v-model="mode"><option value="light">light</option><option value="dark">dark</option></select>
        </label>
        <label class="demo-control">
          <span>对比度</span>
          <select v-model="contrast"><option value="standard">standard</option><option value="medium">medium</option><option value="high">high</option></select>
        </label>
        <span class="or-note">页面色块本身会跟随右上角“主题 / 对比度”实时切换（CSS 变量）；下方元数据展示所选<b> {{ mode }} · {{ contrast }} </b>的十六进制值。</span>
      </div>
      <div class="code-block">
        <div class="code-block__bar"><span>根元素属性 API</span></div>
        <pre>&lt;html data-m3e-theme="light|dark" data-m3e-contrast="standard|medium|high"&gt;
/* 缺省 data-m3e-theme 时跟随系统 prefers-color-scheme；对比度属性同时作用于嵌套子树 */</pre>
      </div>
      <div class="doc-table-wrap">
        <table class="doc-table">
          <thead><tr><th>方案</th><th>生成方式</th></tr></thead>
          <tbody>
            <tr v-for="s in schemes" :key="s.id">
              <td><code>{{ s.id }}</code></td>
              <td class="doc-value">{{ s.id.endsWith('standard') ? 'ColorLightTokens / ColorDarkTokens + expressiveLightColorScheme 覆盖' : 'SchemeExpressive(seed #6750A4, Spec 2025, phone)' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section v-for="group in groups" :key="group.title" class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">palette</span><span>{{ group.title }}（{{ group.roles.length }}）</span></h2>
      <div class="foundation-grid">
        <div v-for="role in group.roles" :key="role" class="swatch">
          <div class="swatch__chip" :style="{ background: `var(--m3e-color-${kebab(role)})` }"></div>
          <div class="swatch__meta">
            <span class="swatch__role">{{ role }}</span>
            <span class="swatch__var">--m3e-color-{{ kebab(role) }} · {{ palette[role] }}</span>
          </div>
        </div>
      </div>
    </section>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">contrast</span><span>对比度与使用原则</span></h2>
      <ul class="doc-list">
        <li>48 个角色全部通过 <code>verify-contrast.mjs</code> 校验：正文配对（onX / X 与 onXContainer / XContainer）≥ 4.5:1，非文本图形配对（outline、primary 图标等）≥ 3:1。</li>
        <li>组件 CSS 只允许引用语义角色变量（<code>--m3e-color-*</code>），<code>verify.mjs</code> 会检查组件与 legacy 样式中无硬编码 hex / rgb / hsl 颜色。</li>
        <li>使用 on* 配对：<code>primary</code> 搭配 <code>on-primary</code>，<code>primary-container</code> 搭配 <code>on-primary-container</code>，不要跨角色混用。</li>
        <li>medium / high 对比度通过根属性切换，无需替换类名；组件内部全部使用令牌变量，因此自动获得更高对比度。</li>
        <li>不要用 opacity 降低正文对比度来表达层级，请改用 <code>on-surface-variant</code> 等角色。</li>
      </ul>
    </section>
  </div>
</template>
