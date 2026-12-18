<script setup lang="ts">
import lock from '../../../../library/spec/token-lock.json';

interface ElevLock {
  elevation: { level0: number; level1: number; level2: number; level3: number; level4: number; level5: number };
}
const elev = (lock as unknown as ElevLock).elevation;
const levels = [0, 1, 2, 3, 4, 5].map((i) => ({ level: i, dp: elev[`level${i}` as keyof ElevLock['elevation']] }));

const usage = [
  { level: 0, items: '表面、卡片（Filled/Outlined）、应用栏静止态、工具栏无阴影状态' },
  { level: 1, items: 'Elevated Card、底部面板（SheetBottom）、Chip elevated' },
  { level: 2, items: '菜单、导航栏、工具栏、浮动按钮悬停、应用栏滚动后、模态宽导航轨' },
  { level: 3, items: 'Dialog、Snackbar、SearchBar、TimePicker/DatePicker 模态、FAB 默认' },
  { level: 4, items: 'FAB 悬停' },
  { level: 5, items: '保留（高海拔过渡/叠加阴影）' },
];
</script>

<template>
  <div class="doc-page">
    <header class="doc-header">
      <div class="doc-breadcrumb"><router-link to="/">首页</router-link><span>/</span><span>基础规范</span><span>/</span><span>高度</span></div>
      <div class="doc-title-row">
        <h1 class="doc-title">高度</h1>
        <span class="doc-title__en">Elevation</span>
        <span class="doc-badge">6 档（0–5）</span>
      </div>
      <p class="doc-lead">
        高度用来表达表面之间的层级关系与浮起程度。数值取自 Compose 1.5.0 的 <code>ElevationTokens.Level0..5</code>（0 / 1 / 3 / 6 / 8 / 12dp），
        在 Web 上转换为多层柔和阴影（<code>--m3e-elevation-shadow-0..5</code>），同时为组件提供对应的语义变量。
      </p>
      <div class="doc-links">
        <a class="doc-link" href="https://m3.material.io/styles/elevation/overview" target="_blank" rel="noopener noreferrer"><span class="m3e-icon">open_in_new</span><span>官方高度规范</span></a>
      </div>
    </header>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">layers</span><span>6 档高度对照</span></h2>
      <div class="foundation-grid">
        <div v-for="item in levels" :key="item.level" class="elevation-tile" style="background: var(--m3e-color-surface-container-low); padding: 20px">
          <div class="elevation-tile__box" :style="{ boxShadow: `var(--m3e-elevation-shadow-${item.level})` }">Level {{ item.level }}</div>
          <strong style="color: var(--m3e-color-on-surface)">{{ item.dp }}dp</strong>
          <span>--m3e-elevation-{{ item.level }} / --m3e-elevation-shadow-{{ item.level }}</span>
        </div>
      </div>
      <p class="or-note">
        阴影随浅色/深色主题与对比度自动适配；在深色主题下表面颜色本身也会随高度逐级变亮（surface → surfaceContainerLowest → … → surfaceContainerHighest），阴影仍用于表达浮起层次。
      </p>
    </section>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">apps</span><span>组件使用对照</span></h2>
      <div class="doc-table-wrap">
        <table class="doc-table">
          <thead><tr><th>Level</th><th>dp</th><th>典型组件</th></tr></thead>
          <tbody>
            <tr v-for="u in usage" :key="u.level">
              <td><code>level{{ u.level }}</code></td>
              <td>{{ elev[`level${u.level}` as keyof ElevLock['elevation']] }}dp</td>
              <td class="doc-value">{{ u.items }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">lightbulb</span><span>使用原则</span></h2>
      <ul class="doc-list">
        <li>高度表达层级而非装饰：同一层级的表面使用同一高度，避免相邻卡片高度不同。</li>
        <li>交互元素在悬停/按压时可在相邻档位间变化（如 Elevated 卡片悬停 Level1 → Level2，FAB 悬停 Level3 → Level4）。</li>
        <li>模态遮罩配合高度使用：Dialog 与 Snackbar 使用 Level3，底部/侧边面板使用 Level1/Level2。</li>
        <li>不要自定义任意像素阴影；通过 <code>--m3e-elevation-shadow-N</code> 引用令牌，保证浅色/深色与对比度一致。</li>
      </ul>
    </section>
  </div>
</template>
