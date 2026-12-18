<script setup lang="ts">
import { computed } from 'vue';
import { components, baseline } from '../data/catalog';
import contrastReport from '../../../library/spec/contrast-report.json';
import tokenLock from '../../../library/spec/token-lock.json';

const info = baseline as unknown as {
  name: string;
  verifiedAt: string;
  compose: { artifact: string; version: string; channel: string; releasedAt: string; sourcesUrl: string; apiReference: string };
  design: { site: string; componentsIndex: string; componentDirectoryCount: number };
  web: { materialWebStatus: string; implementationBasis: string[]; targetBrowser: string };
};

const lockMeta = (tokenLock as { meta: { generatedAt: string; colorSeed: string; notes: string[]; sources: { maven: string; docs: string; design: string } } }).meta;

const contrast = contrastReport as unknown as {
  generatedAt: string;
  source: string;
  summary: { schemes: number; pairsPerScheme: number; total: number; passed: number; failed: number };
  schemes: Record<string, { minTextRatio: number; entries: { pair: string; foreground: string; background: string; ratio: number; threshold: number; pass: boolean; usage: string }[] }>;
};

const schemeNames = computed(() => Object.keys(contrast.schemes));
const coreCount = computed(() => components.filter((c) => c.status.includes('核心')).length);
const legacyCount = computed(() => components.filter((c) => c.status === 'Legacy').length);
const tokenFileCount = computed(() => new Set(components.flatMap((c) => c.tokenSources)).size);
const behaviorCount = computed(() => new Set(components.flatMap((c) => c.js)).size);

const selectedScheme = 'light-standard';
const schemeRows = computed(() => contrast.schemes[selectedScheme]?.entries ?? []);
</script>

<template>
  <div class="doc-page">
    <header class="doc-header">
      <div class="doc-breadcrumb"><router-link to="/">首页</router-link><span>/</span><span>资源</span><span>/</span><span>规范溯源</span></div>
      <h1 class="doc-title">规范溯源与校验报告</h1>
      <p class="doc-lead">
        每一项令牌、组件与对比度结论都可回溯到官方来源。本页数据直接读取自仓库中经脚本生成的
        <code>library/spec/components.json</code>、<code>token-lock.json</code> 与 <code>contrast-report.json</code>，并在
        <code>npm run verify</code> 中持续校验。
      </p>
    </header>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">info</span><span>基线信息</span></h2>
      <div class="doc-table-wrap">
        <table class="doc-table">
          <tbody>
            <tr><th>基线名称</th><td>{{ info.name }}（校验日期 {{ info.verifiedAt }}）</td></tr>
            <tr><th>Compose 版本</th><td>{{ info.compose.artifact }} · {{ info.compose.channel }} · {{ info.compose.releasedAt }}</td></tr>
            <tr><th>官方源码</th><td><a :href="info.compose.sourcesUrl" target="_blank" rel="noopener noreferrer">material3-android-1.5.0-sources.jar ↗</a></td></tr>
            <tr><th>设计规范</th><td><a :href="info.design.site" target="_blank" rel="noopener noreferrer">m3.material.io ↗</a> · 组件目录 {{ info.design.componentDirectoryCount }} 项</td></tr>
            <tr><th>Material Web 状态</th><td>{{ info.web.materialWebStatus }} → 本库以 Compose 1.5.0 源码令牌 + 设计规范 + 官方算法自研实现</td></tr>
            <tr><th>目标浏览器</th><td>{{ info.web.targetBrowser }}</td></tr>
          </tbody>
        </table>
      </div>
      <div class="pill-row">
        <span class="pill">组件目录 {{ components.length }}/36</span>
        <span class="pill">核心 {{ coreCount }} · Legacy-only {{ legacyCount }}</span>
        <span class="pill">锁定令牌源文件 {{ tokenFileCount }} 个</span>
        <span class="pill">注册行为 {{ behaviorCount }} 类</span>
        <span class="pill">颜色种子 {{ lockMeta.colorSeed }}</span>
        <span class="pill">令牌生成 {{ lockMeta.generatedAt }}</span>
      </div>
      <div class="doc-card" style="display:flex; flex-direction:column; gap:8px">
        <strong style="font-size: 0.9rem">实现依据（优先级：源码令牌 &gt; 规范页面 &gt; 官方算法生成）</strong>
        <ul class="doc-list">
          <li v-for="(item, i) in info.web.implementationBasis" :key="i">{{ item }}</li>
          <li v-for="(note, i) in lockMeta.notes" :key="'n' + i">{{ note }}</li>
        </ul>
      </div>
    </section>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">contrast</span><span>对比度报告（WCAG）</span></h2>
      <p class="or-note">
        共校验 {{ contrast.summary.schemes }} 套配色 × {{ contrast.summary.pairsPerScheme }} 组语义配对 = {{ contrast.summary.total }} 项，
        通过 {{ contrast.summary.passed }} 项，失败 {{ contrast.summary.failed }} 项。正文配对阈值 4.5:1，非文本/图形配对阈值 3:1。
        报告生成于 {{ contrast.generatedAt }}，来源：{{ contrast.source }}。
      </p>
      <div class="doc-table-wrap">
        <table class="doc-table">
          <thead><tr><th>配色方案</th><th>正文配对最低对比度</th><th>全部配对</th></tr></thead>
          <tbody>
            <tr v-for="name in schemeNames" :key="name">
              <td><code>{{ name }}</code></td>
              <td>{{ contrast.schemes[name].minTextRatio.toFixed(2) }}:1</td>
              <td>{{ contrast.schemes[name].entries.every((e) => e.pass) ? '全部通过 ✓' : '存在失败项' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="doc-table-wrap">
        <table class="doc-table">
          <thead><tr><th>配对（{{ selectedScheme }}）</th><th>前景 / 背景</th><th>比值 / 阈值</th><th>用途</th></tr></thead>
          <tbody>
            <tr v-for="row in schemeRows" :key="row.pair">
              <td><code>{{ row.pair }}</code></td>
              <td><code>{{ row.foreground }}</code> / <code>{{ row.background }}</code></td>
              <td>{{ row.ratio.toFixed(2) }}:1 ≥ {{ row.threshold }}:1 {{ row.pass ? '✓' : '✗' }}</td>
              <td class="doc-value">{{ row.usage }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">fact_check</span><span>36 个官方组件目录溯源</span></h2>
      <div class="doc-table-wrap">
        <table class="doc-table" style="min-width: 860px">
          <thead>
            <tr><th>组件目录</th><th>状态</th><th>Compose API（1.5.0）</th><th>令牌源</th><th>库文件</th><th>官方规范</th></tr>
          </thead>
          <tbody>
            <tr v-for="c in components" :key="c.id">
              <td>
                <router-link :to="c.demoRoute"><strong>{{ c.name_zh }}</strong></router-link>
                <div class="doc-value">{{ c.id }}</div>
              </td>
              <td>
                <span class="doc-badge" :class="{ 'doc-badge--legacy': c.status === 'Legacy', 'doc-badge--spec': c.status.includes('设计规范') }">{{ c.status }}</span>
              </td>
              <td>{{ c.composeApis.length ? c.composeApis.join('、') : '—（无对应 API）' }}</td>
              <td>
                <template v-if="c.tokenSources.length">
                  <code v-for="t in c.tokenSources" :key="t" style="display: block">{{ t }}</code>
                </template>
                <span v-else class="doc-value">设计规范 + 共享令牌</span>
              </td>
              <td>
                <code v-for="f in c.css" :key="f" style="display: block">{{ f }}</code>
                <code v-for="j in c.js" :key="j" style="display: block; color: var(--m3e-color-tertiary)">data-m3e="{{ j }}"</code>
              </td>
              <td><a :href="c.specUrl" target="_blank" rel="noopener noreferrer">m3.material.io ↗</a></td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="or-note">
        校验命令：<code>npm run verify</code> 依次执行官方源码令牌锁校验、对比度全配对校验、类型检查、库与文档站构建；
        <code>library/scripts/verify.mjs</code> 还会检查组件覆盖度、令牌 CSS 一致性、无硬编码颜色、RTL 物理属性与关键尺寸断言。
      </p>
    </section>
  </div>
</template>
