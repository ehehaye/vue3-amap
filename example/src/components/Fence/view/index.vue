<template>
  <div class="h-full w-full">
    <a-map-map :map-style="isDark ? 'dark' : 'normal'">
      <slot />
      <a-map-fit-view />
      <a-map-vector
        v-for="config in props.fences"
        :key="config.gfid"
        :config="config"
      />
    </a-map-map>
  </div>
</template>

<script setup lang="ts">
import { isDark } from '@/composables/theme';
import type { Fence } from '@/model/fence';

defineOptions({ name: 'FenceView' });

const props = withDefaults(
  defineProps<{
    fences?: Fence[];
  }>(),
  {
    fences: () => [],
  },
);
</script>
