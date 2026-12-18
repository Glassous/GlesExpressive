<script setup lang="ts">
const principles = [
  { icon: 'contrast', title: '对比度', points: ['正文配对（onSurface/onContainer）≥ 4.5:1；非文本图形与图标 ≥ 3:1', '6 套配色方案全部由 verify-contrast.mjs 校验，结果见规范溯源页', '组件不使用硬编码颜色，对比度属性切换后自动生效'] },
  { icon: 'ads_click', title: '触控目标', points: ['可交互目标至少 48×48px；xs/sm 按钮与图标按钮通过 ::before 扩展可点区域', '相邻目标保持 ≥ 8px 间隔', '底部面板拖拽手柄仅作增强，必须同时提供可点按的关闭按钮'] },
  { icon: 'keyboard', title: '键盘与焦点', points: ['使用原生 button / a / input / dialog 等元素，自动获得激活与焦点语义', '复杂组件实现 WAI-ARIA 模式：Tabs（roving + 自动激活）、Menu（menu/menuitem + Esc）、Dialog（焦点陷阱 + 归还焦点）', '焦点环 3px secondary（--m3e-state-focus-ring-width），仅在 :focus-visible 显示', '所有图标按钮与纯图标控件必须有 aria-label，装饰图标加 aria-hidden="true"'] },
  { icon: 'record_voice_over', title: '语义与屏幕阅读器', points: ['Toast 类反馈（Snackbar）通过 role="status" + aria-live="polite" 播报，不抢焦点', '动态区域（计数器）不只用数字变化表达，同时提供说明文本', '状态同时使用颜色 + 形状 + 图标/文本，不依赖单一颜色', '选中态、展开态、勾选态分别使用 aria-selected / aria-expanded / aria-checked / aria-pressed'] },
  { icon: 'accessibility_new', title: '动效与感知', points: ['尊重 prefers-reduced-motion，或在根元素设置 data-m3e-reduced-motion="true"', '减弱动效下：空间过渡时长压缩为 0.01ms，Loading Indicator 退化为静态圆形，轮播滚动改为瞬时', '不闪烁、不自动无限循环干扰阅读的动画', '触控场景不依赖悬停（Tooltip 同时支持 focus，菜单支持点击）'] },
];

const semantics = [
  { component: 'Button / IconButton / FAB', semantic: '<button type="button"> / <a>；Toggle 使用 aria-pressed', keys: 'Tab 聚焦，Enter / Space 激活' },
  { component: 'Checkbox / Radio / Switch', semantic: '原生 input[type=checkbox|radio] + <label>', keys: 'Space 切换；Radio 组方向键切换' },
  { component: 'Text field / Search', semantic: '<label> 或 aria-label；错误 aria-invalid + 描述文本', keys: 'Tab 进入，输入/清除/切换可见性按钮可聚焦' },
  { component: 'Tabs', semantic: 'tablist → tab（aria-selected/aria-controls）→ tabpanel', keys: '← → Home End 自动激活；Tab 进入面板' },
  { component: 'Menu', semantic: 'aria-haspopup="menu" + role="menu" / menuitem*', keys: '↑ ↓ Home End 移动；Esc 关闭并归还焦点' },
  { component: 'Dialog / Sheet / Modal Rail', semantic: '原生 <dialog>.showModal() + aria-labelledby', keys: '焦点约束在对话框内；Esc 关闭；关闭后焦点归还' },
  { component: 'Sliders', semantic: '原生 input[type=range] + aria-label', keys: '← → Home End PageUp/PageDown' },
  { component: 'Progress / Loading', semantic: 'role="progressbar" + aria-valuenow（确定型）', keys: '非交互状态元素，由 aria-live 区域配合说明' },
];
</script>

<template>
  <div class="doc-page">
    <header class="doc-header">
      <div class="doc-breadcrumb"><router-link to="/">首页</router-link><span>/</span><span>基础规范</span><span>/</span><span>无障碍</span></div>
      <div class="doc-title-row">
        <h1 class="doc-title">无障碍</h1>
        <span class="doc-title__en">Accessibility</span>
        <span class="doc-badge">WCAG 2.2 AA</span>
      </div>
      <p class="doc-lead">
        无障碍是组件库的默认行为而非附加项：所有组件优先使用原生语义元素，行为层补齐 WAI-ARIA 键盘模式与焦点管理，
        视觉层通过对比度校验、触控目标扩展与减弱动效支持保证可用性。
      </p>
      <div class="doc-links">
        <a class="doc-link" href="https://m3.material.io/foundations/accessible-design/accessibility-basics" target="_blank" rel="noopener noreferrer"><span class="m3e-icon">open_in_new</span><span>官方无障碍基础</span></a>
        <router-link to="/traceability" class="doc-link"><span class="m3e-icon">contrast</span><span>对比度校验报告</span></router-link>
      </div>
    </header>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">verified</span><span>五项核心原则</span></h2>
      <div style="display:flex; flex-direction:column; gap:12px">
        <div v-for="p in principles" :key="p.title" class="doc-card" style="display:flex; gap:16px; align-items:flex-start">
          <span class="m3e-icon" style="font-size: 28px; color: var(--m3e-color-primary); flex: none">{{ p.icon }}</span>
          <div style="display:flex; flex-direction:column; gap:6px">
            <strong style="font-size: 0.95rem">{{ p.title }}</strong>
            <ul class="doc-list">
              <li v-for="(pt, i) in p.points" :key="i">{{ pt }}</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">keyboard</span><span>组件语义与键盘约定</span></h2>
      <div class="doc-table-wrap">
        <table class="doc-table" style="min-width: 720px">
          <thead><tr><th>组件</th><th>语义 / ARIA</th><th>键盘</th></tr></thead>
          <tbody>
            <tr v-for="s in semantics" :key="s.component">
              <td><strong>{{ s.component }}</strong></td>
              <td class="doc-value">{{ s.semantic }}</td>
              <td>{{ s.keys }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">build</span><span>开发者检查清单</span></h2>
      <ul class="doc-list">
        <li>每个纯图标按钮都有 <code>aria-label</code>；每个输入框都有 label 或 <code>aria-label</code>。</li>
        <li>动态内容变化通过 <code>m3e:*</code> 事件同步到你的状态管理，并保持 DOM 的可访问属性（aria-selected / aria-checked / aria-expanded）与视觉一致。</li>
        <li>使用本库的 <code>emit</code> / <code>onCustom</code> 编写可取消交互时，注意 <code>preventDefault()</code> 会阻止状态更新与关闭动作。</li>
        <li>自定义容器不要移除原生 <code>&lt;dialog&gt;</code> / <code>&lt;button&gt;</code> 语义，也不要覆盖 <code>:focus-visible</code> 样式而不提供替代焦点指示。</li>
        <li>RTL：使用逻辑属性（inset-inline / padding-inline / margin-inline）与 <code>dir="rtl"</code>，库内已验证组件 CSS 不含物理 left/right padding/margin。</li>
      </ul>
    </section>
  </div>
</template>
