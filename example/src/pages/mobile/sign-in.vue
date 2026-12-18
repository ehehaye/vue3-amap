<template>
  <fence-view :fences="fences">
    <a-button
      class="absolute! bottom-[90px] right-[120px] z-[1]"
      shape="round"
      :loading="loading"
      @click="handleSubmit"
    >
      <check-outlined />签到
    </a-button>
    <position-watcher @update:position="handlePositionUpdate" />
  </fence-view>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { message } from 'ant-design-vue';
import { CheckOutlined } from '@ant-design/icons-vue';
import FenceView from '@/components/Fence/view/index.vue';
import PositionWatcher from '@/components/PositionWatcher/index.vue';
import { useFenceCheck, useFenceList } from '@/composables/useFence';

defineOptions({ name: 'SignIn' });

const props = withDefaults(
  defineProps<{
    gfids?: number[];
  }>(),
  {
    gfids: () => [],
  },
);

const { fences, refresh } = useFenceList({ gfids: props.gfids });
const { loading, check } = useFenceCheck();
const position = ref<[number, number] | null>(null);

onMounted(() => refresh());

const handlePositionUpdate = (next: [number, number]) => {
  position.value = next;
};

const handleSubmit = async () => {
  if (!position.value) {
    message.warning('正在获取定位，请稍候');
    return;
  }

  const isInFence = await check({
    location: position.value,
    gfids: props.gfids,
  });

  if (isInFence) {
    message.success('签到成功！');
  } else {
    message.error('签到失败，不在指定区域！');
  }
};
</script>
