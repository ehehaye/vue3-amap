<template>
  <a-layout class="h-screen w-screen">
    <a-layout class="bg-app-bg!">
      <page-header />
      <page-main />
      <page-footer class="max-md:hidden" />
    </a-layout>
  </a-layout>
</template>

<script setup lang="ts">
import PageFooter from './PageFooter.vue';
import PageHeader from './PageHeader.vue';
import PageMain from './PageMain.vue';

defineOptions({ name: 'PageView' });
</script>
