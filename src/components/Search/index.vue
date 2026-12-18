<template>
  <div class="a-map__search" :style="props.position">
    <input
      :id="id"
      class="a-map__search-input"
      placeholder="输入地名进行搜索"
    />
  </div>
</template>

<script lang="ts">
import { defineComponent, onBeforeUnmount, onMounted } from 'vue';
import type { PropType } from 'vue';
import { uuid } from '@rthx/utils';
import { handleError } from '~/core/error';
import { useInjectMap } from '~/components/Map/composable';

export default defineComponent({
  name: 'AMapSearch',
  props: {
    position: {
      type: Object as PropType<AMap.ControlConfig['position']>,
      default: () => ({ top: '40px', left: '90px' }),
    },
  },
  setup(props) {
    const id = `a-map__search${uuid()}`;
    const { AMap, map } = useInjectMap();
    let autoComplete;
    let placeSearch;

    onMounted(() => {
      autoComplete = new AMap.Autocomplete({ input: id });
      placeSearch = new AMap.PlaceSearch({ map });

      autoComplete.on('select', (e) => {
        placeSearch.setCity(e.poi.adcode);
        placeSearch.search(e.poi.name);
      });

      autoComplete.on('error', ({ info }) =>
        handleError({ info, target: '输入提示' }),
      );
      placeSearch.on('error', ({ info }) =>
        handleError({ info, target: '搜索服务' }),
      );
    });

    onBeforeUnmount(() => {
      map.remove(autoComplete);
      map.remove(placeSearch);
    });

    return { props, id };
  },
});
</script>

<style lang="less">
.a-map__search {
  position: absolute;
  z-index: 1;

  &-input {
    box-sizing: border-box;
    height: 32px;
    padding: 4px 11px;
    font-size: 14px;
    line-height: 1.5715;
    color: var(--a-map-control-color, #000000d9);
    background: var(--a-map-control-bg, #fff);
    border: 1px solid var(--a-map-control-border, #d9d9d9);
    border-radius: 4px;
    outline: none;
    transition: all 0.3s;

    &::placeholder {
      color: var(--a-map-control-color, #000000d9);
      opacity: 0.45;
    }

    &:hover,
    &:focus {
      border-color: var(--a-map-control-border-hover, #40a9ff);
    }
  }
}
</style>
~/utils~/core/error
