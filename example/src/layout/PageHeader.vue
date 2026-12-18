<template>
  <a-layout-header class="bg-app-panel! p-0! transition-colors duration-300">
    <a-row class="h-full px-4" :wrap="false">
      <a-col flex="none">
        <div class="flex h-full items-center gap-2">
          <span
            class="flex size-7 items-center justify-center rounded-md bg-primary/10 text-primary"
          >
            <environment-outlined />
          </span>
          <span class="whitespace-nowrap text-base font-semibold max-md:hidden">
            电子围栏系统
          </span>
          <span class="mx-2 h-5 w-px bg-current opacity-10 max-md:hidden" />
        </div>
      </a-col>

      <a-col :flex="1" class="min-w-0">
        <a-menu :selected-keys="[route.path]" mode="horizontal">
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

      <a-col flex="none">
        <div class="flex h-16 items-center gap-2">
          <a-tooltip
            :title="
              isDark ? '切换为浅色模式' : '切换为深色模式（默认跟随系统）'
            "
          >
            <a-switch
              v-model:checked="isDark"
              class="tour-theme"
              :aria-label="isDark ? '切换为浅色模式' : '切换为深色模式'"
            >
              <template #checkedChildren>
                <bulb-filled />
              </template>
              <template #unCheckedChildren>
                <bulb-outlined />
              </template>
            </a-switch>
          </a-tooltip>
          <a-tooltip title="使用教程">
            <a-button
              type="text"
              class="flex! h-8 w-8 items-center justify-center p-0! text-lg! transition-colors hover:text-primary!"
              aria-label="使用教程"
              @click="startTour"
            >
              <question-circle-outlined />
            </a-button>
          </a-tooltip>

          <a-tooltip title="GitHub 仓库">
            <a-button
              type="text"
              class="tour-github flex! h-8 w-8 items-center justify-center p-0! text-lg! transition-colors hover:text-primary!"
              aria-label="打开 GitHub 仓库"
              @click="openRepo"
            >
              <github-outlined />
            </a-button>
          </a-tooltip>
        </div>
      </a-col>
    </a-row>
  </a-layout-header>

  <a-tour
    :open="tourOpen"
    :steps="tourSteps"
    @close="closeTour"
    @finish="closeTour"
  >
    <template #indicatorsRender="{ current }">
      <div class="flex items-center gap-3">
        <span class="opacity-45"
          >{{ current + 1 }} / {{ tourSteps.length }}</span
        >
        <a-checkbox v-model:checked="neverRemind" class="text-xs!">
          不再提示
        </a-checkbox>
      </div>
    </template>
  </a-tour>
</template>

<script setup lang="ts">
import {
  BorderOuterOutlined,
  BulbFilled,
  BulbOutlined,
  EditOutlined,
  EnvironmentOutlined,
  EyeOutlined,
  GithubOutlined,
  PlusOutlined,
  QuestionCircleOutlined,
} from '@ant-design/icons-vue';
import { useRoute } from 'vue-router';
import { RouteEnum } from '@/router/enum';
import { isDark } from '@/composables/theme';
import { useTour } from '@/composables/useTour';

defineOptions({ name: 'PageHeader' });

const route = useRoute();
const { tourOpen, neverRemind, tourSteps, startTour, closeTour } = useTour();

const openRepo = () =>
  window.open(
    import.meta.env.VITE_GITHUB_REPO,
    '_blank',
    'noopener,noreferrer',
  );
</script>
