<script setup lang="ts">
import { ref } from 'vue';
import lock from '../../../../library/spec/token-lock.json';

interface WebEntry {
  curve: number[];
  duration: number;
}
interface MotionLock {
  motion: {
    web: Record<'expressive' | 'standard', Record<'spatial' | 'effects', Record<'fast' | 'default' | 'slow', WebEntry>>>;
    duration?: Record<string, number>;
  };
}

const motion = (lock as unknown as MotionLock).motion;
const schemes = ['expressive', 'standard'] as const;
const kinds = ['spatial', 'effects'] as const;
const speeds = ['fast', 'default', 'slow'] as const;

const rows = schemes.flatMap((scheme) =>
  kinds.flatMap((kind) =>
    speeds.map((speed) => ({
      scheme,
      kind,
      speed,
      curve: motion.web[scheme][kind][speed].curve,
      duration: motion.web[scheme][kind][speed].duration,
    })),
  ),
);

const moved = ref(false);
const morph = ref(false);

function trigger() {
  moved.value = !moved.value;
  morph.value = !morph.value;
}
</script>

<template>
  <div class="doc-page">
    <header class="doc-header">
      <div class="doc-breadcrumb"><router-link to="/">首页</router-link><span>/</span><span>基础规范</span><span>/</span><span>动效</span></div>
      <div class="doc-title-row">
        <h1 class="doc-title">动效</h1>
        <span class="doc-title__en">Motion</span>
        <span class="doc-badge">Expressive / Standard × Spatial / Effects</span>
      </div>
      <p class="doc-lead">
        M3E 的动效由弹簧物理驱动，并按“空间（spatial：位置、尺寸、形状）”与“效果（effects：颜色、透明度）”分为两组曲线。
        本库采用官方 Web 弹簧换算表（m3.material.io/styles/motion/overview/specs）提供的 cubic-bezier 与时长，
        并为每个方案/速度/类型输出 CSS 变量；JS 侧同时提供基于官方弹簧参数（damping / stiffness）的积分器。
      </p>
      <div class="doc-links">
        <a class="doc-link" href="https://m3.material.io/styles/motion/overview/specs" target="_blank" rel="noopener noreferrer"><span class="m3e-icon">open_in_new</span><span>官方动效规格</span></a>
      </div>
    </header>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">table_chart</span><span>官方 Web 换算表（12 组曲线）</span></h2>
      <div class="doc-table-wrap">
        <table class="doc-table">
          <thead><tr><th>方案</th><th>类型</th><th>速度</th><th>曲线</th><th>时长</th><th>CSS 变量</th></tr></thead>
          <tbody>
            <tr v-for="r in rows" :key="`${r.scheme}-${r.speed}-${r.kind}`">
              <td><code>{{ r.scheme }}</code></td>
              <td>{{ r.kind === 'spatial' ? '空间 Spatial' : '效果 Effects' }}</td>
              <td>{{ r.speed }}</td>
              <td><code>cubic-bezier({{ r.curve.join(', ') }})</code></td>
              <td>{{ r.duration }}ms</td>
              <td class="doc-value">--m3e-motion-{{ r.scheme }}-{{ r.speed }}-{{ r.kind }}-{curve,duration}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="or-note">
        根元素设置 <code>data-m3e-motion="expressive"</code>（默认，弹簧感更强）或 <code>"standard"</code>（更克制）；
        语义别名 <code>--m3e-motion-fast/default/slow-spatial/effects</code> 会随该属性自动切换，组件无需改动。
        <code>data-m3e-reduced-motion="true"</code> 或系统 <code>prefers-reduced-motion</code> 会把时长压缩为 0.01ms。
      </p>
    </section>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">animation</span><span>交互演示（切换右上角“动效”观察差异）</span></h2>
      <div class="doc-card" style="display:flex; flex-direction:column; gap:20px">
        <div style="display:flex; gap:24px; flex-wrap:wrap; align-items:center">
          <div
            style="width:56px; height:56px; border-radius: var(--m3e-shape-md); background: var(--m3e-color-primary); transition: transform var(--m3e-motion-default-spatial), border-radius var(--m3e-motion-default-spatial);"
            :style="moved ? 'transform: translateX(200px); border-radius: var(--m3e-shape-full);' : ''"
          ></div>
          <button type="button" class="m3e-btn m3e-btn--filled m3e-btn--sm" @click="trigger">
            <span class="m3e-icon">play_arrow</span>播放空间动效
          </button>
        </div>
        <div style="display:flex; gap:12px; flex-wrap:wrap">
          <div style="flex:1; min-width:160px; padding:16px; border-radius: var(--m3e-shape-md); background: var(--m3e-color-primary-container); color: var(--m3e-color-on-primary-container); transition: background-color var(--m3e-motion-default-effects);" :style="morph ? 'background: var(--m3e-color-tertiary-container); color: var(--m3e-color-on-tertiary-container);' : ''">
            效果动效：颜色使用 effects 曲线（{{ motion.web.expressive.effects.default.duration }}ms / {{ motion.web.standard.effects.default.duration }}ms）
          </div>
          <button type="button" class="m3e-btn m3e-btn--tonal m3e-btn--sm" @click="trigger"><span class="m3e-icon">swap_horiz</span>切换</button>
        </div>
        <div style="display:flex; gap:12px; flex-wrap:wrap; align-items:center">
          <button type="button" class="m3e-btn m3e-btn--filled m3e-btn--md">按住按钮看按压形变</button>
          <span class="m3e-chip m3e-chip--filter" data-m3e="toggle" aria-pressed="false"><span class="m3e-icon m3e-chip__leading">check</span>点击 Filter chip</span>
          <span class="or-note">按压时圆角向小一档收缩；释放后以 expressive spatial 曲线回弹。</span>
        </div>
      </div>
    </section>

    <section class="doc-section">
      <h2 class="doc-section__title"><span class="m3e-icon">tune</span><span>弹簧参数与缓动变量</span></h2>
      <ul class="doc-list">
        <li>弹簧参数（damping / stiffness）保存在 <code>token-lock.json → motion.spring.{expressive,standard}</code>，由 <code>readSpringConfig()</code> 与 <code>animateSpring()</code> 读取和驱动。</li>
        <li>缓动曲线与时长：<code>--m3e-ease-*</code>（emphasized / standard 等）与 <code>--m3e-duration-*</code> 来自 Compose 1.5.0 <code>MotionTokens.kt</code>。</li>
        <li>状态层透明度、阴影与形状变化使用 effects / spatial 两组不同速度，避免“所有属性同速”的机械感。</li>
        <li>不要使用线性缓动（linear）表达空间位移；直接使用语义变量 <code>--m3e-motion-fast/default/slow-spatial</code>。</li>
      </ul>
    </section>
  </div>
</template>
