<script setup lang="ts">
const icons = [
  'home', 'search', 'menu', 'close', 'add', 'check', 'delete', 'edit', 'favorite', 'star',
  'settings', 'notifications', 'mail', 'person', 'account_circle', 'calendar_month', 'schedule', 'timer', 'download', 'upload',
  'share', 'link', 'content_copy', 'more_vert', 'more_horiz', 'arrow_back', 'arrow_forward', 'arrow_drop_down', 'chevron_left', 'chevron_right',
  'expand_more', 'visibility', 'visibility_off', 'lock', 'palette', 'shapes', 'animation', 'layers', 'touch_app', 'accessibility_new',
  'devices', 'category', 'widgets', 'info', 'warning', 'error', 'fact_check', 'contrast', 'light_mode', 'dark_mode',
];

const axes = [
  { axis: 'FILL', range: '0 / 1', default: '0', use: '激活态切换为 1（如选中的导航项、Toggle 按钮）；通过 --m3e-icon-fill 覆盖' },
  { axis: 'wght', range: '100–700', default: '400', use: '字重轴，--m3e-icon-wght；强调场景可提升到 500/600' },
  { axis: 'GRAD', range: '-50–200', default: '0', use: '渐变轴（明暗微调），--m3e-icon-grad' },
  { axis: 'opsz', range: '20 / 24 / 40 / 48', default: '24', use: '光学尺寸轴，--m3e-icon-opsz；小图标用 20，大图标用 40/48' },
];

const sizes = [
  { cls: 'm3e-icon', size: '24px', label: '默认 24' },
  { cls: 'm3e-icon m3e-icon--sm', size: '20px', label: 'sm 20' },
  { cls: 'm3e-icon m3e-icon--md', size: '24px', label: 'md 24' },
  { cls: 'm3e-icon m3e-icon--lg', size: '32px', label: 'lg 32' },
  { cls: 'm3e-icon m3e-icon--xl', size: '40px', label: 'xl 40' },
  { cls: 'm3e-icon m3e-icon--filled', size: '24px · FILL=1', label: 'filled' },
];
</script>

<template>
  <div class="doc-page">
    <header class="doc-header">
      <div class="doc-breadcrumb"><router-link to="/">首页</router-link><span>/</span><span>基础规范</span><span>/</span><span>图标</span></div>
      <div class="doc-title-row">
        <h1 class="doc-title">图标</h1>
        <span class="doc-title__en">Icons</span>
        <span class="doc-badge">Material Symbols · 可变字体</span>
      </div>
      <p class="doc-lead">
        图标使用随库分发的 Material Symbols Outlined 可变字体（<code>library/src/assets/fonts/MaterialSymbolsOutlined.ttf</code>），
        通过 <code>.m3e-icon</code> 类以连字（ligature）方式渲染，支持 FILL / wght / GRAD / opsz 四个可变轴，并能随状态切换填充风格。
      </p>
      <div class="doc-links">
        <a class="doc-link" href="https://m3.material.io/styles/icons/overview" target="_blank" rel="noopener noreferrer"><span class="m3e-icon">open_in_new</span><span>官方图标规范</span></a>
      </div>
    </header>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">tune</span><span>可变轴与 CSS 变量</span></h2>
      <div class="doc-table-wrap">
        <table class="doc-table">
          <thead><tr><th>轴</th><th>取值范围</th><th>默认</th><th>用途与变量</th></tr></thead>
          <tbody>
            <tr v-for="a in axes" :key="a.axis">
              <td><code>{{ a.axis }}</code></td>
              <td>{{ a.range }}</td>
              <td>{{ a.default }}</td>
              <td class="doc-value">{{ a.use }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="or-note">
        用法：<code>&lt;span class="m3e-icon" aria-hidden="true"&gt;favorite&lt;/span&gt;</code>；
        调整轴：<code>style="--m3e-icon-fill: 1; --m3e-icon-wght: 500"</code>。装饰性图标务必加 <code>aria-hidden="true"</code>，独立承担语义的图标按钮需额外提供 <code>aria-label</code>。
      </p>
    </section>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">format_size</span><span>尺寸与填充变体</span></h2>
      <div class="doc-card" style="display:flex; gap:20px; flex-wrap:wrap; align-items:flex-end">
        <div v-for="s in sizes" :key="s.label" style="display:flex; flex-direction:column; align-items:center; gap:8px">
          <span :class="s.cls">{{ s.cls.includes('filled') ? 'notifications' : 'notifications' }}</span>
          <span class="or-note" style="font-size: 0.75rem">{{ s.label }} · {{ s.size }}</span>
        </div>
      </div>
    </section>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">apps</span><span>常用图标速查（50 个）</span></h2>
      <div class="icon-grid">
        <div v-for="name in icons" :key="name" class="icon-cell">
          <span class="m3e-icon" aria-hidden="true">{{ name }}</span>
          <span>{{ name }}</span>
        </div>
      </div>
    </section>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">lightbulb</span><span>使用原则</span></h2>
      <ul class="doc-list">
        <li>同组图标保持同一风格（Outlined 为默认，激活态通过 FILL=1 变为填充），不要混用不同图标库。</li>
        <li>图标尺寸遵循所在组件令牌：按钮 20/24/32/40、列表 24（expressive 20）、导航 24、徽标不使用图标。</li>
        <li>图标与文字同时出现时放在文字之前（leading）；仅图标按钮必须提供可访问名称。</li>
        <li>避免使用图标单独表达复杂概念，需要时配合文字标签或 Tooltip。</li>
      </ul>
    </section>
  </div>
</template>
