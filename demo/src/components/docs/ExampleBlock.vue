<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { initM3E, destroyM3E } from '@gles/m3e';
import type { DocExample } from '../../data/types';

const props = defineProps<{ example: DocExample }>();
const root = ref<HTMLElement | null>(null);

const mount = () => {
  const el = root.value;
  if (!el) return;
  destroyM3E(el);
  initM3E(el);
  props.example.run?.(el);
};

onMounted(() => requestAnimationFrame(mount));
watch(
  () => props.example,
  () => requestAnimationFrame(mount),
  { flush: 'post' },
);
onBeforeUnmount(() => {
  if (root.value) destroyM3E(root.value);
});
</script>

<template>
  <section class="m3e-card m3e-card--outlined example-card">
    <div v-if="example.title || example.note" class="example-head">
      <h4 v-if="example.title" class="example-title">{{ example.title }}</h4>
      <p v-if="example.note" class="example-note">{{ example.note }}</p>
    </div>
    <div class="example-surface">
      <div ref="root" class="example-mount" :class="{ 'example-mount--column': example.column }" v-html="example.html"></div>
    </div>
  </section>
</template>
