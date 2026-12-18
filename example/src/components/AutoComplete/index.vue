<template>
  <a-auto-complete
    autofocus
    allow-clear
    class="absolute! z-[1] w-[300px]"
    :options="options"
    placeholder="输入地名进行搜索"
    :style="inputStyle"
    :status="status"
    @search="handleSearch"
    @select="handleSelect"
  >
    <template #option="item">
      <a-list-item>
        <a-list-item-meta>
          <template #title>
            <p class="truncate" :title="item.value">
              {{ item.value }}
            </p>
          </template>
          <template v-if="typeof item.address === 'string'" #description>
            <p class="truncate" :title="item.address">
              {{ item.address }}
            </p>
          </template>
        </a-list-item-meta>
      </a-list-item>
    </template>
  </a-auto-complete>

  <a-map-marker
    v-if="selectedPos?.length"
    auto-fit-view
    :position="selectedPos"
  />
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import type { CSSProperties } from 'vue';
import { debounce } from '@rthx/utils';
import type { Tip } from '@/model/inputtips';
import { isMobile } from '@/composables/breakpoints';
import { useInputTips } from '@/composables/useInputTips';

defineOptions({ name: 'AutoComplete' });

const props = withDefaults(
  defineProps<{
    position?: CSSProperties;
  }>(),
  {
    position: () => ({ top: '40px', left: '90px' }),
  },
);

type TipOption = Omit<Tip, 'location'> & {
  location?: string;
  value: string;
};

const inputStyle = computed<CSSProperties>(() =>
  isMobile.value
    ? {
        ...props.position,
        top: '8px',
        left: '8px',
        width: 'calc(100% - 16px)',
      }
    : props.position,
);

const { tips, loading, error, search } = useInputTips();
const selectedPos = ref<[number, number] | null>(null);

const options = computed<TipOption[]>(() =>
  tips.value.map((tip) => ({ ...tip, value: tip.name })),
);

const status = computed<'warning' | 'error' | ''>(() => {
  if (loading.value) return 'warning';
  return error.value ? 'error' : '';
});

const searchTips = debounce(search, 1000);

const handleSearch = (value: string) => {
  searchTips(value);
};

const handleSelect = (_value: string, option: TipOption) => {
  if (!option.location) return;

  const [lng, lat] = option.location.split(',').map(Number);
  if (!Number.isFinite(lng) || !Number.isFinite(lat)) return;

  selectedPos.value = [lng, lat];
};
</script>
