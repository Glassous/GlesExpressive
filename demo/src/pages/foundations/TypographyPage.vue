<script setup lang="ts">
import lock from '../../../../library/spec/token-lock.json';

interface TypeToken {
  size: number;
  lineHeight: number;
  weight: number;
  trackingEm: number;
  font: 'brand' | 'plain';
}
interface TypoLock {
  typography: Record<string, TypeToken>;
}

const typography = (lock as unknown as TypoLock).typography;
const kebab = (s: string) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const roles = ['displayLarge', 'displayMedium', 'displaySmall', 'headlineLarge', 'headlineMedium', 'headlineSmall', 'titleLarge', 'titleMedium', 'titleSmall', 'bodyLarge', 'bodyMedium', 'bodySmall', 'labelLarge', 'labelMedium', 'labelSmall'];

const meta = (key: string) => {
  const t = typography[key];
  return `${t.size}px / ${t.lineHeight}px · ${t.weight} · ${t.trackingEm.toFixed(4)}em · ${t.font}`;
};
const specimen = 'Expressive 组件库 Aa 0123';
const fontVars = [
  { label: 'Brand（display / headline / title）', token: '--m3e-font-brand', value: 'Roboto Variable（字重可变）' },
  { label: 'Plain（body / label）', token: '--m3e-font-plain', value: 'Roboto Variable' },
  { label: 'Mono（代码与令牌）', token: '--m3e-font-mono', value: '系统等宽字体回退栈' },
];
</script>

<template>
  <div class="doc-page">
    <header class="doc-header">
      <div class="doc-breadcrumb"><router-link to="/">首页</router-link><span>/</span><span>基础规范</span><span>/</span><span>排版</span></div>
      <div class="doc-title-row">
        <h1 class="doc-title">排版</h1>
        <span class="doc-title__en">Typography</span>
        <span class="doc-badge">15 角色 × 2 字重风格</span>
      </div>
      <p class="doc-lead">
        M3E 定义 15 个字体角色，每个角色包含基线（Baseline）与强调（Emphasized）两种样式，共 30 个样式。数值直接取自 Compose 1.5.0 的
        <code>TypeScaleTokens.kt</code>：字号按 <code>sp ÷ 16 = rem</code> 转换，字距按 <code>tracking ÷ size = em</code> 转换，行高按同样比例转为 rem，确保缩放友好。
      </p>
      <div class="doc-links">
        <a class="doc-link" href="https://m3.material.io/styles/typography/overview" target="_blank" rel="noopener noreferrer"><span class="m3e-icon">open_in_new</span><span>官方排版规范</span></a>
      </div>
    </header>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">text_fields</span><span>字体家族与变量</span></h2>
      <div class="doc-table-wrap">
        <table class="doc-table">
          <thead><tr><th>用途</th><th>CSS 变量</th><th>说明</th></tr></thead>
          <tbody>
            <tr v-for="f in fontVars" :key="f.token"><td>{{ f.label }}</td><td><code>{{ f.token }}</code></td><td class="doc-value">{{ f.value }}</td></tr>
          </tbody>
        </table>
      </div>
      <p class="or-note">
        每个样式对应类名 <code>.m3e-type-&lt;role&gt;</code>（基线）与 <code>.m3e-type-&lt;role&gt;-emphasized</code>（强调），
        以及 5 个 CSS 变量 <code>--m3e-type-&lt;role&gt;-{family,size,line-height,weight,tracking}</code>。字体文件随库分发，无需外部网络。
      </p>
    </section>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">format_size</span><span>15 个角色：Baseline 与 Emphasized</span></h2>
      <div v-for="role in roles" :key="role" class="type-specimen">
        <div class="type-specimen__meta">
          <strong style="color: var(--m3e-color-on-surface)">{{ role }}</strong>
          <span>baseline: {{ meta(role) }}</span>
          <span>emphasized: {{ meta(role + 'Emphasized') }}</span>
        </div>
        <div :class="`m3e-type-${kebab(role)}`">{{ specimen }}</div>
        <div :class="`m3e-type-${kebab(role)}-emphasized`" style="color: var(--m3e-color-primary)">{{ specimen }}</div>
      </div>
    </section>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">code</span><span>用法</span></h2>
      <div class="code-block">
        <div class="code-block__bar"><span>HTML</span></div>
        <pre>&lt;h1 class="m3e-type-headline-large"&gt;页面标题&lt;/h1&gt;
&lt;p class="m3e-type-body-large"&gt;正文内容使用 body-large。&lt;/p&gt;
&lt;span class="m3e-type-label-large-emphasized"&gt;强调标签&lt;/span&gt;</pre>
      </div>
      <ul class="doc-list">
        <li>标题层级使用 display → headline → title；正文使用 body；按钮、标签与徽标使用 label。</li>
        <li>Emphasized 样式用于 M3E 的表现力强调（如大标题、关键标签），不要把同一句文本同时套用两种样式。</li>
        <li>不要把字号写成固定 px 内联样式；使用角色类或令牌变量，以保持整体比例一致。</li>
        <li>组件内部排版全部使用对应角色令牌（例如按钮标签 label-large/medium，列表标题 body-large）。</li>
      </ul>
    </section>
  </div>
</template>
