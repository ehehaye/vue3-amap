<template>
  <a-flex class="h-full w-full" vertical>
    <a-form
      class="fence-form ml-2! mr-3! mb-2! max-md:mx-2!"
      layout="inline"
      :model="config"
      :rules="rules"
      :colon="false"
      @finish="handleSubmit"
    >
      <a-form-item label="名称" name="name">
        <a-input
          v-model:value="config.name"
          class="w-[360px]! max-md:w-full!"
          allow-clear
          :maxlength="20"
          show-count
          placeholder="支持中英文、数字、英文短横线与下划线"
        />
      </a-form-item>

      <a-form-item label="描述" name="desc">
        <a-input
          v-model:value="config.desc"
          class="w-[360px]! max-md:w-full!"
          allow-clear
          :maxlength="100"
          show-count
          placeholder="支持中英文、数字、英文短横线与下划线"
        />
      </a-form-item>

      <a-flex wrap="wrap">
        <a-form-item label="类型" name="type">
          <a-select v-model:value="config.type" disabled>
            <a-select-option :value="'polygon'"> 多边形 </a-select-option>
            <a-select-option :value="'circle'"> 圆形 </a-select-option>
          </a-select>
        </a-form-item>

        <a-form-item>
          <a-button type="primary" html-type="submit" :loading="loading">
            保存
          </a-button>
        </a-form-item>

        <template v-if="childRef">
          <a-form-item v-if="childRef.reaOnlyRef">
            <a-button @click="childRef.start">
              {{ childRef.vectorRef ? '继续' : '开始' }}绘制
            </a-button>
          </a-form-item>

          <template v-else>
            <a-form-item>
              <a-button
                :disabled="!childRef.vectorRef"
                @click="childRef.stop()"
              >
                结束绘制
              </a-button>
            </a-form-item>
            <a-form-item>
              <a-button
                :disabled="!childRef.vectorRef"
                @click="childRef.clear()"
              >
                清空绘制
              </a-button>
            </a-form-item>
          </template>
        </template>
      </a-flex>
    </a-form>

    <a-flex :flex="1">
      <a-map-map :map-style="isDark ? 'dark' : 'normal'">
        <a-map-fit-view />
        <!-- JS SDK 调用，日限额较低 -->
        <!-- <a-map-search /> -->

        <!-- Web API 调用，日限额较高 -->
        <auto-complete />
        <a-map-vector ref="childRef" :config="config" />
        <a-map-toolbar />
        <a-map-scale />
        <a-map-control-bar />
        <!-- <a-map-map-type /> -->
      </a-map-map>
    </a-flex>
  </a-flex>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { onBeforeRouteLeave, useRouter } from 'vue-router';
import { message, Modal } from 'ant-design-vue';
import type { FormProps } from 'ant-design-vue';
import type { ComponentExposed } from 'vue-component-type-helpers';
import { AMapVector } from '@rthx/vue3-amap';
import AutoComplete from '@/components/AutoComplete/index.vue';
import type { AddFencePayload } from '@/api';
import type { Fence } from '@/model/fence';
import { RouteEnum } from '@/router/enum';
import { isDark } from '@/composables/theme';
import { useFenceActions, useFenceDetail } from '@/composables/useFence';

defineOptions({ name: 'FenceEdit' });

const props = withDefaults(
  defineProps<{
    type?: 'circle' | 'polygon';
    gfid?: number | null;
  }>(),
  {
    type: 'circle',
    gfid: null,
  },
);

const router = useRouter();
const hasSaved = ref(false);
const childRef = ref<ComponentExposed<typeof AMapVector> | null>(null);
const { load: loadDetail } = useFenceDetail();
const { loading, add, update } = useFenceActions();

const config = reactive<Fence>({
  gfid: props.gfid ?? undefined,
  type: props.type,
  name: '',
  desc: '',
  shape: null,
});

onBeforeRouteLeave(async (to) => {
  if (hasSaved.value) {
    to.meta.refresh = true;
    return true;
  }

  return new Promise<boolean>((resolve) => {
    Modal.confirm({
      title: '确定离开？',
      content: '当前围栏配置未保存，离开可能导致围栏数据丢失。',
      onOk: () => resolve(true),
      onCancel: () => resolve(false),
    });
  });
});

onMounted(async () => {
  if (!config.gfid) return;

  const detail = await loadDetail(config.gfid);
  if (detail) {
    Object.assign(config, detail);
  }
});

const handleSubmit = async () => {
  if (!childRef.value?.vectorRef) {
    message.error('请绘制围栏');
    return;
  }

  const payload = childRef.value.generateConfig() as AddFencePayload;
  if (config.gfid) {
    await update({ ...payload, gfid: config.gfid });
    message.success('编辑成功');
  } else {
    await add(payload);
    message.success('新增成功');
  }

  hasSaved.value = true;
  await router.push(RouteEnum.MANAGE);
};

const validator = (_rule: unknown, value?: string) => {
  if (!value || /^[\u4E00-\u9FA5a-zA-Z0-9-_]+$/.test(value)) {
    return Promise.resolve();
  }
  return Promise.reject('仅支持中英文、数字、短横线与下划线');
};

const rules: FormProps['rules'] = {
  name: [
    { required: true, message: '请输入名称' },
    { validator, trigger: 'change' },
  ],
  desc: [{ validator, trigger: 'change' }],
};
</script>

<style lang="less">
/* 表单内部节点由 Ant Design 渲染，只能用深层选择器覆盖 */
.fence-form {
  .ant-form-item {
    margin-bottom: 24px !important;
  }

  .ant-form-item-label {
    width: 48px;
    height: 32px;
  }

  @media (max-width: 767px) {
    > .ant-form-item {
      width: 100%;
      margin-bottom: 12px !important;
    }

    .ant-form-item-label {
      flex: none;
    }

    .ant-form-item-control {
      flex: 1;
      min-width: 0;
    }

    .ant-select {
      width: 100%;
    }
  }
}
</style>
