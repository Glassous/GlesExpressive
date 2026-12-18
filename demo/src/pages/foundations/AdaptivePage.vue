<script setup lang="ts">
const classes = [
  { name: 'Compact', range: '< 600px', css: 'm3e-compact', nav: 'Short Navigation Bar / Modal Rail（临时）', panes: '单栏；边距 16px', note: '手机竖屏' },
  { name: 'Medium', range: '600–839px', css: 'm3e-medium', nav: 'Wide Navigation Rail（Collapsed 96px）', panes: '单栏或双栏；边距 24px', note: '平板竖屏 / 折叠屏折叠态' },
  { name: 'Expanded', range: '840–1199px', css: 'm3e-expanded', nav: 'Wide Navigation Rail（Expanded 280px）', panes: '双栏（列表 + 详情）', note: '平板横屏 / 小尺寸桌面' },
  { name: 'Large', range: '1200–1599px', css: 'm3e-large', nav: 'Wide Navigation Rail（Expanded）', panes: '三栏或固定宽度内容居中（≤ 1040px）', note: '桌面显示器' },
  { name: 'XLarge', range: '≥ 1600px', css: 'm3e-xlarge', nav: 'Wide Navigation Rail（Expanded）', panes: '内容最大宽度约束，避免超长行宽', note: '超宽屏' },
];

const utils = [
  { token: '.m3e-hide-medium / .m3e-show-medium', meaning: '≥ 600px 时隐藏 / 显示' },
  { token: '.m3e-hide-expanded / .m3e-show-expanded', meaning: '≥ 840px 时隐藏 / 显示' },
  { token: '.m3e-hide-large / .m3e-show-large', meaning: '≥ 1200px 时隐藏 / 显示' },
  { token: '.m3e-show-xlarge', meaning: '≥ 1600px 时显示（此前隐藏）' },
  { token: '.m3e-hide-compact / .m3e-show-expanded-only', meaning: '< 600px 时隐藏 / 仅在 expanded 及以上显示' },
];
</script>

<template>
  <div class="doc-page">
    <header class="doc-header">
      <div class="doc-breadcrumb"><router-link to="/">首页</router-link><span>/</span><span>基础规范</span><span>/</span><span>自适应</span></div>
      <div class="doc-title-row">
        <h1 class="doc-title">自适应</h1>
        <span class="doc-title__en">Adaptive</span>
        <span class="doc-badge">5 档窗口宽度</span>
      </div>
      <p class="doc-lead">
        布局根据窗口宽度（window size class）切换导航形态、分栏数量与边距。M3E 采用五种宽度类别：compact（&lt;600）、medium（600–839）、
        expanded（840–1199）、large（1200–1599）与 xlarge（≥1600）。本库同时提供断点工具类与响应式组件布局（导航栏、导航轨、面板）。
      </p>
      <div class="doc-links">
        <a class="doc-link" href="https://m3.material.io/foundations/layout/applying-layout/window-size-classes" target="_blank" rel="noopener noreferrer"><span class="m3e-icon">open_in_new</span><span>官方窗口尺寸类规范</span></a>
      </div>
    </header>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">devices</span><span>窗口尺寸类与布局映射</span></h2>
      <div class="doc-table-wrap">
        <table class="doc-table" style="min-width: 760px">
          <thead><tr><th>类别</th><th>宽度</th><th>推荐导航</th><th>窗格与边距</th><th>典型设备</th></tr></thead>
          <tbody>
            <tr v-for="c in classes" :key="c.name">
              <td><strong>{{ c.name }}</strong><div class="doc-value"><code>.{{ c.css }}</code></div></td>
              <td>{{ c.range }}</td>
              <td>{{ c.nav }}</td>
              <td class="doc-value">{{ c.panes }}</td>
              <td class="doc-value">{{ c.note }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">responsive_layout</span><span>响应式断点工具类</span></h2>
      <div class="doc-table-wrap">
        <table class="doc-table">
          <thead><tr><th>类名</th><th>生效条件</th></tr></thead>
          <tbody>
            <tr v-for="u in utils" :key="u.token"><td><code>{{ u.token }}</code></td><td class="doc-value">{{ u.meaning }}</td></tr>
          </tbody>
        </table>
      </div>
      <div class="doc-card" style="display:flex; flex-direction:column; gap:10px">
        <strong style="font-size: 0.9rem">实时演示：调整浏览器窗口宽度观察下方标签变化</strong>
        <div class="pill-row">
          <span class="m3e-show-medium m3e-badge m3e-badge--static">medium 及以上（≥ 600px）</span>
          <span class="m3e-show-expanded m3e-badge m3e-badge--static m3e-badge--primary">expanded 及以上（≥ 840px）</span>
          <span class="m3e-show-large m3e-badge m3e-badge--static m3e-badge--secondary">large 及以上（≥ 1200px）</span>
          <span class="m3e-hide-medium m3e-badge m3e-badge--static m3e-badge--tertiary">compact（&lt; 600px）</span>
        </div>
        <span class="or-note">侧栏文档站在 &lt; 960px 时收为抽屉，也是同一断点思路的应用。</span>
      </div>
    </section>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">lightbulb</span><span>使用原则</span></h2>
      <ul class="doc-list">
        <li>导航形态随宽度升级：compact 用 Short Navigation Bar；medium 用 Collapsed Wide Navigation Rail；expanded 及以上用 Expanded Wide Navigation Rail（5+ 目的地或需要文字标签时）。</li>
        <li>面板（Dialog、Bottom Sheet、Side Sheet）在窄屏优先全屏或底部面板，宽屏使用居中对话框或侧边面板。</li>
        <li>文本行宽控制在 60–80 字符（约 720–840px），大屏内容区居中并保留最大宽度。</li>
        <li>边距随窗口增大：compact 16px / medium 24px / expanded 及以上按栅格（12 列，边距 24–40px）。</li>
        <li>不要只按设备类型（手机/桌面）判断布局，应依据可用窗口宽度（例如折叠屏展开态与平板横屏同为 expanded）。</li>
      </ul>
    </section>
  </div>
</template>
