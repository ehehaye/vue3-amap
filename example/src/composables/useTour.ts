import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useStorage } from '@vueuse/core';
import type { TourStepProps } from 'ant-design-vue';
import { RouteEnum } from '@/router/enum';
import { isMobile } from '@/composables/breakpoints';

const TOUR_DISMISSED_KEY = 'vue3-amap-tour-dismissed:v1';

/** 顶栏使用教程：首次进入管理页自动展示，也可手动重新打开 */
export function useTour() {
  const route = useRoute();

  const tourDismissed = useStorage(TOUR_DISMISSED_KEY, false);
  const tourOpen = ref(false);
  const neverRemind = ref(tourDismissed.value);
  const autoTourShown = ref(false);

  const targetOf = (selector: string) => () =>
    document.querySelector<HTMLElement>(selector) as HTMLElement;

  const tourStepsBase: TourStepProps[] = [
    {
      title: '欢迎使用电子围栏示例',
      description:
        '跟随本教程快速了解主要功能，之后可点击右上角的问号按钮重新查看。',
    },
    {
      title: '围栏管理',
      description: '查看、编辑、删除已创建的电子围栏，也可从这里新建围栏。',
      target: targetOf('.tour-manage'),
      placement: 'bottom',
    },
    {
      title: '围栏预览',
      description: '在地图上查看围栏范围，并生成二维码在手机端预览与签到。',
      target: targetOf('.tour-preview'),
      placement: 'bottom',
    },
    {
      title: '深浅色切换',
      description: '切换浅色 / 深色模式，首次进入默认跟随系统。',
      target: targetOf('.tour-theme'),
      placement: 'bottomLeft',
    },
    {
      title: '源码地址',
      description: '查看项目源码与更新记录。',
      target: targetOf('.tour-github'),
      placement: 'bottomRight',
    },
  ];

  // 小屏顶栏菜单可能折叠导致目标不可见，降级为居中文案
  const tourSteps = computed<TourStepProps[]>(() =>
    isMobile.value
      ? tourStepsBase.map(({ title, description }) => ({ title, description }))
      : tourStepsBase,
  );

  const closeTour = () => {
    tourDismissed.value = neverRemind.value;
    tourOpen.value = false;
  };

  const startTour = () => {
    // 手动查看后不再自动弹出，避免同一会话内重复打扰
    autoTourShown.value = true;
    tourOpen.value = true;
  };

  // 仅在管理页首次进入时自动展示，其他页面通过问号按钮手动触发
  const tryAutoTour = async () => {
    if (
      autoTourShown.value ||
      tourDismissed.value ||
      isMobile.value ||
      route.path !== RouteEnum.MANAGE
    ) {
      return;
    }

    autoTourShown.value = true;
    await nextTick();
    tourOpen.value = true;
  };

  onMounted(tryAutoTour);
  watch(() => route.path, tryAutoTour);

  return { tourOpen, neverRemind, tourSteps, startTour, closeTour };
}
