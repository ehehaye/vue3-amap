<template>
  <a-layout-footer
    class="bg-transparent! pt-2! pb-4! text-center text-xs! leading-6 opacity-60 max-md:px-3!"
  >
    电子围栏示例 · 数据由高德猎鹰轨迹服务提供，仅供演示 ·
    <a
      :href="repo"
      class="text-primary!"
      target="_blank"
      rel="noopener noreferrer"
    >
      GitHub
    </a>
  </a-layout-footer>
</template>

<script setup lang="ts">
defineOptions({ name: 'PageFooter' });

const repo = import.meta.env.VITE_GITHUB_REPO;
</script>
