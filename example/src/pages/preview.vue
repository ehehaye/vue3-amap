<template>
  <div class="preview relative h-full w-full">
    <fence-view :fences="checkedFences" />
    <a-card
      v-show="fences.length"
      class="absolute! right-5 top-5 z-[1] w-[230px] max-md:inset-x-3 max-md:bottom-3 max-md:top-auto max-md:max-h-[45vh] max-md:w-auto max-md:overflow-auto"
    >
      <a-checkbox-group v-model:value="checkedGfids" :options="options" />
      <a-divider class="my-[18px]!" />
      <div>
        <a-qrcode :value="scanUrl" :size="180" class="max-md:hidden!" />
        <p class="m-2 text-center max-md:hidden">在手机上预览 & 签到</p>
      </div>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { message } from 'ant-design-vue';
import FenceView from '@/components/Fence/view/index.vue';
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

onMounted(async () => {
  await refresh();

  // 未指定 gfids，默认全选
  if (!props.gfids.length) {
    checkedGfids.value = fences.value.map(({ gfid }) => gfid);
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
/* 复选框组的内部节点由 Ant Design 渲染，只能用深层选择器覆盖 */
.preview {
  .ant-checkbox-group {
    display: flex;
    flex-direction: column;
    flex-wrap: nowrap;
    width: 100%;
    max-height: 250px;
    padding: 2px 8px;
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
      max-height: 120px;
    }
  }
}
</style>
