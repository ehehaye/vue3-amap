<template>
  <div class="a-map-fit-view" :style="position">
    <button class="a-map-fit-view__btn" @click="map.setFitView()">
      <navigation-icon />
    </button>
  </div>
</template>

<script setup lang="ts">
import { useInjectMap } from '~/components/Map/composable';
import NavigationIcon from './navigation.svg';

defineOptions({
  name: 'AMapFitView',
});
defineProps({
  position: {
    type: Object,
    default: () => ({ bottom: '90px', right: '80px' }),
  },
});
const { map } = useInjectMap();
</script>

<style lang="less">
.a-map-fit-view {
  position: absolute;
  z-index: 1;

  &__btn {
    line-height: 1;
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    font-weight: 400;
    white-space: nowrap;
    text-align: center;
    background-image: none;
    border: 1px solid transparent;
    box-shadow: var(--a-map-control-shadow, 0 2px #00000004);
    cursor: pointer;
    transition: all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1);
    user-select: none;
    touch-action: manipulation;
    height: 32px;
    padding: 0;
    font-size: 14px;
    color: var(--a-map-control-color, #000000d9);
    border-color: var(--a-map-control-border, #d9d9d9);
    background: var(--a-map-control-bg, #fff);
    min-width: 32px;
    border-radius: 50%;

    svg {
      display: block;
    }

    &:hover,
    &:focus {
      color: var(--a-map-control-color-hover, #40a9ff);
      border-color: var(--a-map-control-border-hover, #40a9ff);
      background: var(--a-map-control-bg-hover, #fff);
    }
  }
}
</style>
