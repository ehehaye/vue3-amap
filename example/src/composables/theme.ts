import { computed } from 'vue';
import { theme } from 'ant-design-vue';
import { useDark } from '@vueuse/core';

/**
 * 深色模式开关
 * - 默认跟随系统（自动适配）
 * - 手动切换后写入 localStorage，刷新后保持
 * - 同步写入 html[data-theme]，供样式与地图使用
 */
export const isDark = useDark({
  storageKey: 'vue3-amap-theme',
  attribute: 'data-theme',
  valueDark: 'dark',
  valueLight: 'light',
});

/** Ant Design Vue 主题配置 */
export const themeConfig = computed(() => ({
  algorithm: isDark.value ? theme.darkAlgorithm : theme.defaultAlgorithm,
  token: {
    colorPrimary: '#8b5cf6',
  },
}));
