<template>
  <div class="preview relative flex h-full w-full flex-col max-md:gap-3">
    <div class="min-h-0 flex-1">
      <fence-view :fences="checkedFences" />
    </div>
    <a-card
      v-show="fences.length"
      class="md:absolute! md:right-5 md:top-5 md:z-[1] md:w-[230px]"
      :body-style="cardBodyStyle"
    >
      <div class="max-md:flex max-md:gap-2">
        <a-popover
          v-model:open="fencePopoverOpen"
          trigger="click"
          :placement="isMobile ? 'topLeft' : 'leftTop'"
        >
          <template #content>
            <div class="fence-options">
              <a-checkbox-group
                v-model:value="checkedGfids"
                :options="options"
              />
            </div>
          </template>
          <a-button block>
            围栏（{{ checkedGfids.length }}/{{ fences.length }}）
          </a-button>
        </a-popover>
        <template v-if="isMobile">
          <a-button type="primary" block :href="scanUrl">前往签到</a-button>
        </template>
        <template v-else>
          <a-divider class="my-[18px]!" />
          <a-qrcode :value="scanUrl" :size="180" />
          <a :href="scanUrl" class="m-2 block text-center">
            在手机上预览 & 签到
          </a>
        </template>
      </div>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import type { CSSProperties } from 'vue';
import { useRouter } from 'vue-router';
import { message } from 'ant-design-vue';
import FenceView from '@/components/Fence/view/index.vue';
import { isMobile } from '@/composables/breakpoints';
import { useFenceList } from '@/composables/useFence';
import { RouteEnum } from '@/router/enum';

defineOptions({ name: 'Preview' });

const props = withDefaults(
  defineProps<{
    gfids?: number[];
  }>(),
  {
    gfids: () => [],
  },
);

const router = useRouter();
const { fences, refresh } = useFenceList();
const checkedGfids = ref([...props.gfids]);

const checkedFences = computed(() =>
  fences.value.filter(({ gfid }) => checkedGfids.value.includes(gfid)),
);
const options = computed(() =>
  fences.value.map(({ name, gfid }) => ({ label: name, value: gfid })),
);

const scanUrl = computed(() => {
  const { href } = router.resolve({
    path: RouteEnum.SIGN_IN,
    query: {
      gfids: checkedGfids.value,
    },
  });
  return `${window.location.origin}${import.meta.env.BASE_URL}/${href}`;
});

/** 移动端收窄卡片内边距，避免面板过度遮挡地图 */
const cardBodyStyle = computed<CSSProperties>(() => ({
  padding: isMobile.value ? '12px' : '24px',
}));

/** 大屏默认展开围栏列表，手机端默认收起 */
const fencePopoverOpen = ref(false);

onMounted(async () => {
  await refresh();

  // 未指定 gfids，默认全选
  if (!props.gfids.length) {
    checkedGfids.value = fences.value.map(({ gfid }) => gfid);
  }

  // 大屏默认展开围栏列表
  if (!isMobile.value && fences.value.length) {
    fencePopoverOpen.value = true;
  }

  if (!fences.value.length) {
    message.warning('暂无围栏，请先创建');
  }

  if (checkedGfids.value.length >= 2) {
    message.info({
      content: '同时预览多个相距较远的围栏时，地图将会以较高比例缩放',
      key: 'preview-fence-tip',
      duration: 6,
    });
  }
});
</script>

<style lang="less">
/* 复选框组的内部节点由 Ant Design 渲染，且 Popover 挂载在 body 上，只能全局覆盖 */
.fence-options {
  width: 190px;

  .ant-checkbox-group {
    display: flex;
    flex-direction: column;
    flex-wrap: nowrap;
    width: 100%;
    max-height: 250px;
    overflow: auto;
  }

  .ant-checkbox-group-item {
    display: flex;
    margin: 4px 0;
    width: 100%;

    span:last-of-type {
      flex: 1;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  @media (max-width: 767px) {
    .ant-checkbox-group {
      max-height: 160px;
    }
  }
}
</style>
