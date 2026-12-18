<script setup lang="ts">
import { baseline, components } from '../data/catalog';
import ExampleBlock from '../components/docs/ExampleBlock.vue';

const info = baseline as unknown as {
  compose: { artifact: string; version: string; releasedAt: string };
  deprecatedInM3E: { retired: string; replacement: string; specUrl: string }[];
};

const legacyComponents = components.filter((c) => c.status === 'Legacy' || c.status === '核心+Legacy' || c.migration);

const legacyPreview = {
  title: 'Legacy 组件预览（引入 @gles/m3e/legacy.css 后生效）',
  note: '以下全部使用 m3e-legacy-* 命名空间，与核心 m3e.css 互不污染。',
  html: `<div style="display:flex; flex-direction:column; gap:16px; width:100%; align-items:flex-start">
  <div style="display:flex; gap:8px; flex-wrap:wrap">
    <button type="button" class="m3e-legacy-btn">Legacy Filled</button>
    <button type="button" class="m3e-legacy-btn m3e-legacy-btn--filled-tonal">Tonal</button>
    <button type="button" class="m3e-legacy-btn m3e-legacy-btn--outlined">Outlined</button>
    <button type="button" class="m3e-legacy-btn m3e-legacy-btn--text">Text</button>
  </div>
  <div class="m3e-legacy-segmented" role="group" aria-label="View">
    <button type="button" class="m3e-legacy-segment" aria-pressed="true"><span class="m3e-icon">calendar_view_day</span>Day</button>
    <button type="button" class="m3e-legacy-segment" aria-pressed="false">Week</button>
    <button type="button" class="m3e-legacy-segment" aria-pressed="false">Month</button>
  </div>
  <div class="m3e-legacy-tabs m3e-legacy-tabs--secondary" role="tablist" aria-label="Legacy tabs" style="max-width: 360px">
    <button type="button" class="m3e-legacy-tab" role="tab" aria-selected="true">概览</button>
    <button type="button" class="m3e-legacy-tab" role="tab" aria-selected="false">规格</button>
    <button type="button" class="m3e-legacy-tab" role="tab" aria-selected="false">评价</button>
  </div>
  <div style="display:flex; gap:12px; align-items:center; flex-wrap:wrap">
    <button type="button" class="m3e-legacy-fab m3e-legacy-fab--small" aria-label="Edit"><span class="m3e-icon">edit</span></button>
    <button type="button" class="m3e-legacy-fab" aria-label="Edit"><span class="m3e-icon">edit</span></button>
    <button type="button" class="m3e-legacy-fab m3e-legacy-fab--large" aria-label="Edit"><span class="m3e-icon">edit</span></button>
  </div>
  <div style="display:flex; gap:12px; flex-wrap:wrap; width:100%">
    <div class="m3e-legacy-nav-rail" style="border-radius:16px; border:1px solid var(--m3e-color-outline-variant)">
      <button type="button" class="m3e-legacy-nav-rail__item" aria-current="page"><span class="m3e-legacy-nav-rail__indicator"><span class="m3e-icon">home</span></span><span class="m3e-legacy-nav-rail__label">Home</span></button>
      <button type="button" class="m3e-legacy-nav-rail__item"><span class="m3e-legacy-nav-rail__indicator"><span class="m3e-icon">search</span></span><span class="m3e-legacy-nav-rail__label">Search</span></button>
    </div>
    <div style="flex:1; min-width:240px; display:flex; flex-direction:column; gap:12px">
      <div class="m3e-legacy-top-app-bar" style="border-radius:16px; overflow:hidden; box-shadow: var(--m3e-elevation-shadow-1)">
        <div class="m3e-legacy-top-app-bar__row">
          <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" aria-label="Menu"><span class="m3e-icon">menu</span></button>
          <div class="m3e-legacy-top-app-bar__title">Legacy TopAppBar</div>
        </div>
      </div>
      <div class="m3e-legacy-nav-bar" style="border-radius:16px; overflow:hidden; box-shadow: var(--m3e-elevation-shadow-1)">
        <button type="button" class="m3e-legacy-nav-bar__item" aria-current="page"><span class="m3e-legacy-nav-bar__indicator"><span class="m3e-icon">home</span></span><span class="m3e-legacy-nav-bar__label">Home</span></button>
        <button type="button" class="m3e-legacy-nav-bar__item"><span class="m3e-legacy-nav-bar__indicator"><span class="m3e-icon">explore</span></span><span class="m3e-legacy-nav-bar__label">Explore</span></button>
      </div>
      <div class="m3e-legacy-bottom-app-bar" style="border-radius:16px; overflow:hidden">
        <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" aria-label="Edit"><span class="m3e-icon">edit</span></button>
        <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" aria-label="Favorite"><span class="m3e-icon">favorite</span></button>
      </div>
    </div>
  </div>
</div>`,
};
</script>

<template>
  <div class="doc-page">
    <header class="doc-header">
      <div class="doc-breadcrumb"><router-link to="/">首页</router-link><span>/</span><span>资源</span><span>/</span><span>迁移指南</span></div>
      <h1 class="doc-title">从 M3 迁移到 M3E</h1>
      <p class="doc-lead">
        Material 3 Expressive 更新了组件的尺寸、形状、动效与命名。以下清单列出 {{ info.compose.artifact }} 基线中已淘汰或变更的组件与规格，
        以及本库提供的替代方案。被淘汰组件仍可通过独立入口 <code>@gles/m3e/legacy.css</code> 使用（类名前缀 <code>m3e-legacy-*</code>），但新设计不应再选用。
      </p>
      <div class="doc-links">
        <a class="doc-link" href="https://m3.material.io/components" target="_blank" rel="noopener noreferrer">
          <span class="m3e-icon">open_in_new</span><span>m3.material.io 组件目录</span>
        </a>
        <router-link to="/traceability" class="doc-link">
          <span class="m3e-icon">fact_check</span><span>查看规范溯源</span>
        </router-link>
      </div>
    </header>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">swap_horiz</span><span>淘汰与替代对照</span></h2>
      <div class="doc-table-wrap">
        <table class="doc-table">
          <thead>
            <tr><th>已淘汰 / 变更项</th><th>M3E 替代方案</th><th>官方规范</th></tr>
          </thead>
          <tbody>
            <tr v-for="item in info.deprecatedInM3E" :key="item.retired">
              <td><strong>{{ item.retired }}</strong></td>
              <td>{{ item.replacement }}</td>
              <td><a :href="item.specUrl" target="_blank" rel="noopener noreferrer">m3.material.io ↗</a></td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="callout">
        迁移建议：先替换组件类名，再核对尺寸与形状（M3E 的按钮、FAB、导航与工具栏尺寸均有调整），最后检查动效（M3E 默认使用 Expressive 弹簧曲线，
        本库已通过 <code>data-m3e-motion</code> 切换标准/表现力方案）。
      </div>
    </section>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">history</span><span>Legacy 组件与 CSS 入口</span></h2>
      <div class="doc-table-wrap">
        <table class="doc-table">
          <thead>
            <tr><th>组件</th><th>状态</th><th>淘汰项</th><th>替代方案</th><th>Legacy 样式文件</th></tr>
          </thead>
          <tbody>
            <tr v-for="c in legacyComponents" :key="c.id">
              <td><router-link :to="c.demoRoute">{{ c.name_zh }}</router-link></td>
              <td>{{ c.status }}</td>
              <td>{{ c.migration?.deprecated ?? '—' }}</td>
              <td>{{ c.migration?.replacement ?? '—' }}</td>
              <td><code>{{ c.migration?.legacyCss ?? '—' }}</code></td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="code-block">
        <div class="code-block__bar"><span>引入 Legacy 样式</span></div>
        <pre>import '@gles/m3e/style.css';   // 核心组件（m3e-*）
import '@gles/m3e/legacy.css';  // 淘汰组件（m3e-legacy-*），按需引入</pre>
      </div>
      <ExampleBlock :example="legacyPreview" />
    </section>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">checklist</span><span>迁移检查清单</span></h2>
      <ul class="doc-list">
        <li>Segmented buttons → connected Button group（单选）或 Split button（主操作 + 菜单）。</li>
        <li>NavigationBar → Short Navigation Bar（<code>.m3e-nav-bar</code>）；NavigationRail → Wide Navigation Rail（<code>.m3e-nav-rail</code>，支持展开与模态）。</li>
        <li>NavigationDrawer → Wide Navigation Rail 展开态 / Modal Wide Navigation Rail（<code>.m3e-sheet--rail</code>）。</li>
        <li>Medium / Large TopAppBar → MediumFlexible / LargeFlexible App Bar（滚动折叠）；BottomAppBar → Docked Toolbar（64px）。</li>
        <li>Small FAB（40dp）已取消：FAB 尺寸改为 56 / 80 / 96；基线 Extended FAB 对应 Small（56px）。</li>
        <li>TabRow / ScrollableTabRow → Primary / Secondary Tabs（<code>.m3e-tabs</code>），指示条由行为脚本测量滑动。</li>
      </ul>
    </section>
  </div>
</template>
