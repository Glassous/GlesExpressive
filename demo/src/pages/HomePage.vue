<script setup lang="ts">
import { categories, foundations, components, baseline } from '../data/catalog';

const info = baseline as unknown as {
  compose: { artifact: string; version: string; channel: string; releasedAt: string };
  design: { site: string; componentDirectoryCount: number };
  verifiedAt: string;
};

const quickStart = `# 安装依赖（工作区已包含 library / demo）
npm install

# 构建组件库（CSS + JS + 类型 + 字体）
npm run build:lib

# 启动文档与演示站
npm run dev

# 全量校验（令牌锁 / 对比度 / 类型 / 构建）
npm run verify`;

const usageCode = `// main.ts
import '@gles/m3e/style.css';
import { initM3E, onCustom, showSnackbar, morphShape } from '@gles/m3e';

initM3E(); // 初始化页面全部 data-m3e 行为（幂等，可重复调用）`;

const stats = [
  { num: '36', label: '官方组件目录全覆盖' },
  { num: '48×6', label: '颜色角色 × 6 套配色方案' },
  { num: '35', label: 'MaterialShapes 形状生成' },
  { num: '30', label: '字体样式（15 基线 + 15 Emphasized）' },
  { num: String(info.design.componentDirectoryCount), label: 'm3.material.io 组件目录' },
];
</script>

<template>
  <div class="doc-page">
    <section class="hero">
      <span class="hero__eyebrow"><span class="m3e-icon" style="font-size: 16px">verified</span>基线：{{ info.compose.artifact.replace('androidx.compose.material3:', '') }} · {{ info.compose.channel }} · {{ info.compose.releasedAt }}</span>
      <h1 class="hero__title">Material 3 <em>Expressive</em><br />Web 组件库</h1>
      <p class="hero__lead">
        纯 CSS 驱动、按需 JS 增强的 Material 3 Expressive 组件库。全部尺寸、颜色、形状与动效数值均从 Compose Material 3 1.5.0 稳定版源码与 m3.material.io 当前规范逐项提取并锁定，
        覆盖 36 个官方组件目录、9 项基础规范与淘汰组件迁移路径。
      </p>
      <div class="hero__actions">
        <router-link to="/components/buttons" class="m3e-btn m3e-btn--filled m3e-btn--sm">
          <span class="m3e-icon" aria-hidden="true">widgets</span>浏览 36 个组件
        </router-link>
        <router-link to="/foundations/color" class="m3e-btn m3e-btn--tonal m3e-btn--sm">
          <span class="m3e-icon" aria-hidden="true">palette</span>基础规范
        </router-link>
        <router-link to="/traceability" class="m3e-btn m3e-btn--outlined m3e-btn--sm">
          <span class="m3e-icon" aria-hidden="true">fact_check</span>规范溯源与对比度报告
        </router-link>
      </div>
    </section>

    <section class="doc-section">
      <div class="home-stats">
        <div v-for="s in stats" :key="s.label" class="stat">
          <span class="stat__num">{{ s.num }}</span>
          <span class="stat__label">{{ s.label }}</span>
        </div>
      </div>
    </section>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">layers</span><span>基础规范</span></h2>
      <div class="home-grid">
        <router-link v-for="f in foundations" :key="f.id" :to="`/foundations/${f.id}`" class="home-card">
          <div class="home-card__top">
            <span class="m3e-icon" style="color: var(--m3e-color-primary)">{{ f.icon }}</span>
            <span class="home-card__en">{{ f.en }}</span>
          </div>
          <span class="home-card__name">{{ f.title }}</span>
          <span class="home-card__desc">查看规范说明、令牌与交互示例</span>
        </router-link>
      </div>
    </section>

    <section v-for="group in categories" :key="group.category" class="doc-section">
      <h2 class="doc-section__title">
        <span class="m3e-icon">category</span>
        <span>{{ group.category }}（{{ group.items.length }}）</span>
      </h2>
      <div class="home-grid">
        <router-link v-for="c in group.items" :key="c.id" :to="c.demoRoute" class="home-card">
          <div class="home-card__top">
            <span class="home-card__name">{{ c.name_zh }}</span>
            <span class="doc-badge" :class="{ 'doc-badge--legacy': c.status === 'Legacy', 'doc-badge--spec': c.status.includes('设计规范') }">{{ c.status }}</span>
          </div>
          <span class="home-card__en">{{ c.name_en }}</span>
          <span class="home-card__desc">{{ c.composeApis.length ? c.composeApis.slice(0, 3).join(' / ') : '按设计规范实现（1.5.0 无 API）' }}</span>
        </router-link>
      </div>
    </section>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">terminal</span><span>快速开始</span></h2>
      <div class="code-block">
        <div class="code-block__bar"><span>Shell</span></div>
        <pre>{{ quickStart }}</pre>
      </div>
      <div class="code-block">
        <div class="code-block__bar"><span>TypeScript</span></div>
        <pre>{{ usageCode }}</pre>
      </div>
      <p class="or-note">
        命名约定：包名 <code>@gles/m3e</code>；类名 <code>m3e-*</code>；CSS 变量 <code>--m3e-*</code>；行为通过 <code>data-m3e="&lt;behavior&gt;"</code> 绑定；事件 <code>m3e:*</code>；
        淘汰样式位于独立入口 <code>@gles/m3e/legacy.css</code>（类名前缀 <code>m3e-legacy-*</code>）。
      </p>
    </section>
  </div>
</template>
