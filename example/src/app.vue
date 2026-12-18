<template>
  <a-config-provider :locale="zhCN" :theme="themeConfig">
    <a-spin :spinning="globalLoading" class="h-screen! max-h-screen!">
      <div class="h-screen w-screen">
        <router-view />
      </div>
    </a-spin>
  </a-config-provider>
</template>

<script setup lang="ts">
import zhCN from 'ant-design-vue/es/locale/zh_CN';
import { themeConfig } from '@/composables/theme';
import { globalLoading } from '@/utils/share';
</script>
