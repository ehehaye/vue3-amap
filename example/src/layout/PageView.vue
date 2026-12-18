<template>
  <a-layout id="page-view">
    <a-layout>
      <a-layout-header>
        <a-row class="h-100">
          <a-col :flex="1">
            <a-menu
              :selected-keys="[route.path]"
              class="ml-8"
              mode="horizontal"
            >
              <a-menu-item :key="RouteEnum.MANAGE">
                <router-link :to="RouteEnum.MANAGE" class="tour-manage">
                  <border-outer-outlined />
                  <span>围栏管理</span>
                </router-link>
              </a-menu-item>

              <a-menu-item :key="RouteEnum.PREVIEW">
                <router-link :to="RouteEnum.PREVIEW" class="tour-preview">
                  <eye-outlined />
                  <span>围栏预览</span>
                </router-link>
              </a-menu-item>

              <a-menu-item
                v-if="route.path === RouteEnum.FENCE_ADD"
                :key="RouteEnum.FENCE_ADD"
              >
                <router-link :to="RouteEnum.FENCE_ADD">
                  <plus-outlined />
                  <span>新建围栏</span>
                </router-link>
              </a-menu-item>

              <a-menu-item
                v-if="route.path === RouteEnum.FENCE_EDIT"
                :key="RouteEnum.FENCE_EDIT"
              >
                <router-link :to="RouteEnum.FENCE_EDIT">
                  <edit-outlined />
                  <span>编辑围栏</span>
                </router-link>
              </a-menu-item>
            </a-menu>
          </a-col>

          <a-col>
            <div class="header-actions">
              <a-tooltip title="使用教程">
                <a-button
                  type="text"
                  class="trigger"
                  aria-label="使用教程"
                  @click="startTour"
                >
                  <QuestionCircleOutlined />
                </a-button>
              </a-tooltip>

              <a-tooltip
                :title="
                  isDark ? '切换为浅色模式' : '切换为深色模式（默认跟随系统）'
                "
              >
                <a-switch
                  v-model:checked="isDark"
                  class="theme-switch tour-theme"
                  :aria-label="isDark ? '切换为浅色模式' : '切换为深色模式'"
                >
                  <template #checkedChildren>
                    <BulbFilled />
                  </template>
                  <template #unCheckedChildren>
                    <BulbOutlined />
                  </template>
                </a-switch>
              </a-tooltip>

              <a-tooltip title="GitHub 仓库">
                <a-button
                  type="text"
                  class="trigger tour-github"
                  aria-label="打开 GitHub 仓库"
                  @click="openRepo"
                >
                  <GithubOutlined />
                </a-button>
              </a-tooltip>
            </div>
          </a-col>
        </a-row>
      </a-layout-header>

      <a-layout-content>
        <router-view v-slot="{ Component }">
          <transition name="transition-fade" mode="out-in">
            <keep-alive :include="['Manage']">
              <component :is="Component" />
            </keep-alive>
          </transition>
        </router-view>
      </a-layout-content>
    </a-layout>

    <a-tour
      :open="tourOpen"
      :steps="tourSteps"
      @close="closeTour"
      @finish="closeTour"
    >
      <template #indicatorsRender="{ current }">
        <div class="tour-footer">
          <span class="tour-progress">
            {{ current + 1 }} / {{ tourSteps.length }}
          </span>
          <a-checkbox v-model:checked="neverRemind">不再提示</a-checkbox>
        </div>
      </template>
    </a-tour>
  </a-layout>
</template>

<script setup lang="ts">
import {
  BorderOuterOutlined,
  BulbFilled,
  BulbOutlined,
  EditOutlined,
  EyeOutlined,
  GithubOutlined,
  PlusOutlined,
  QuestionCircleOutlined,
} from '@ant-design/icons-vue';
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { useStorage } from '@vueuse/core';
import { useRoute } from 'vue-router';
import type { TourStepProps } from 'ant-design-vue';
import { RouteEnum } from '@/router/enum';
import { isDark } from '@/composables/theme';
import { isMobile } from '@/composables/breakpoints';

const route = useRoute();
const openRepo = () => window.open(import.meta.env.VITE_GITHUB_REPO, '_blank');

const TOUR_DISMISSED_KEY = 'vue3-amap-tour-dismissed:v1';

const tourDismissed = useStorage(TOUR_DISMISSED_KEY, false);
const tourOpen = ref(false);
const neverRemind = ref(tourDismissed.value);
const autoTourShown = ref(false);

const targetOf = (selector: string) => () =>
  document.querySelector(selector) as HTMLElement;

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
</script>

<style lang="less">
#page-view {
  width: 100vw;
  height: 100vh;

  .ant-layout {
    background: var(--app-bg);
  }

  .ant-layout-header {
    background: var(--app-panel-bg);
    padding: 0;
    transition: background-color 0.3s;
  }

  .ant-layout-content {
    margin: 24px 16px;
    padding: 24px;
    background: var(--app-panel-bg);
    min-height: 280px;
    overflow: hidden;
    transition: background-color 0.3s;
  }

  .header-actions {
    display: flex;
    align-items: center;
    height: 64px;
    padding: 0 8px;
  }

  .theme-switch {
    margin-right: 4px;
  }

  .trigger {
    font-size: 18px;
    padding: 0 16px;
    cursor: pointer;
    transition: color 0.3s;

    &:hover {
      color: #8b5cf6;
    }
  }

  @media (max-width: 767px) {
    .ant-layout-content {
      margin: 12px 8px;
      padding: 12px;
    }

    .trigger {
      padding: 0 8px;
    }
  }
}

.tour-footer {
  display: flex;
  align-items: center;
  gap: 12px;

  .tour-progress {
    opacity: 0.45;
  }

  .ant-checkbox-wrapper {
    font-size: 12px;
  }
}
</style>
