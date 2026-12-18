<template>
  <div ref="containerRef" class="a-map-map__wrapper">
    <slot v-if="initialized" />
  </div>
</template>

<script setup lang="ts">
import {
  onBeforeUnmount,
  onMounted,
  shallowReactive,
  ref,
  nextTick,
  watch,
} from 'vue';
import type { PropType } from 'vue';
import AMapLoader from '@amap/amap-jsapi-loader';
import config from '~/core/config';
import { useProvideMap, AMapProvider } from './composable';
import { MAP_STYLES } from './map-style';
import type { MapStyle } from './map-style';
import { handleError } from '~/core/error';

defineOptions({ name: 'AMapMap' });
const props = defineProps({
  mapStyle: {
    type: String as PropType<MapStyle>,
    default: 'normal',
    validator: (v: string) => (MAP_STYLES as readonly string[]).includes(v),
  },
});

const emit = defineEmits(['complete', 'destroy']);
const mapState = shallowReactive<AMapProvider>({ AMap: null, map: null });
const initialized = ref<boolean>(false);
const containerRef = ref<HTMLElement>();

useProvideMap(mapState);

onMounted(async () => {
  try {
    const AMap = await AMapLoader.load(config);
    const map = new AMap.Map(containerRef.value, {
      resizeEnable: true,
      zoom: 12,
      mapStyle: `amap://styles/${props.mapStyle}`,
    });

    map.on('complete', () => {
      initialized.value = true;
      emit('complete');
    });

    Object.assign(mapState, { AMap, map });
  } catch (info) {
    handleError({ info, target: '地图加载' });
  }
});

watch(
  () => props.mapStyle,
  () => {
    mapState.map?.setMapStyle(`amap://styles/${props.mapStyle}`);
  },
);

onBeforeUnmount(() => {
  // 确保子组件及地图内元素销毁完毕
  nextTick(() => {
    mapState.map?.destroy();
    emit('destroy');
  });
});
</script>

<style lang="less">
// 深色模式配色变量，供地图原生控件与组件库内部 UI 复用
.a-map-theme-dark() {
  --a-map-control-bg: #1f1f1f;
  --a-map-control-bg-hover: #2b2b2b;
  --a-map-control-color: #ffffffd9;
  --a-map-control-color-hover: #69b1ff;
  --a-map-control-border: #424242;
  --a-map-control-border-hover: #69b1ff;
  --a-map-control-divider: #303030;
  --a-map-control-shadow: 0 2px 8px #00000080;
  --a-map-panel-bg: #1f1f1f;
  --a-map-panel-color: #ffffffd9;
  --a-map-panel-hover: #2b2b2b;
  --a-map-text-secondary: #8c8c8c;
  --a-map-scale-bg: rgba(0, 0, 0, 0.35);
  --a-map-scale-color: #ffffffd9;
  --a-map-controlbar-filter: invert(1) hue-rotate(180deg);
}

// 默认变量使用零优先级选择器，消费方可直接覆盖
:where(:root) {
  --a-map-control-bg: #fff;
  --a-map-control-bg-hover: #f0f0f0;
  --a-map-control-color: #000000d9;
  --a-map-control-color-hover: #40a9ff;
  --a-map-control-border: #d9d9d9;
  --a-map-control-border-hover: #40a9ff;
  --a-map-control-divider: #eee;
  --a-map-control-shadow: 0 2px 8px #0000001f;
  --a-map-panel-bg: #fff;
  --a-map-panel-color: #000000d9;
  --a-map-panel-hover: #f5f5f5;
  --a-map-text-secondary: #c1c1c1;
  --a-map-scale-bg: hsla(0, 0%, 100%, 0.5);
  --a-map-scale-color: #333;
  --a-map-controlbar-filter: none;
}

// 支持宿主应用通过 data-theme 或 .dark 显式切换深色模式
:where(html[data-theme='dark'], html.dark) {
  .a-map-theme-dark();
}

// 未显式指定主题时跟随系统
@media (prefers-color-scheme: dark) {
  :where(html:not([data-theme='light']):not(.light)) {
    .a-map-theme-dark();
  }
}

.a-map-map__wrapper {
  width: max(100%, 100px);
  height: max(100%, 100px);
  overflow: hidden;

  // 高德原生工具栏
  .amap-toolbar {
    background-color: var(--a-map-control-bg);
    box-shadow: var(--a-map-control-shadow);

    span {
      color: var(--a-map-control-color);

      &:first-child {
        border-bottom-color: var(--a-map-control-divider);
      }

      &:hover {
        background-color: var(--a-map-control-bg-hover);
      }
    }
  }

  // 高德原生比例尺
  .amap-scalecontrol {
    background-color: var(--a-map-scale-bg);

    .amap-scale-text {
      color: var(--a-map-scale-color);
    }

    .amap-scale-edgeleft,
    .amap-scale-edgeright,
    .amap-scale-middle {
      background-color: var(--a-map-scale-color);
      border-color: var(--a-map-scale-bg);
    }
  }

  // 高德原生定位按钮
  .amap-geolocation {
    background-color: var(--a-map-control-bg);
    box-shadow: var(--a-map-control-shadow);

    img {
      background-color: transparent;
    }
  }

  // 高德原生图层切换控件
  .amap-ctrl-icon-layer,
  .amap-ctrl-list-layer {
    color: var(--a-map-control-color);
    background-color: var(--a-map-control-bg);
    box-shadow: var(--a-map-control-shadow);
  }

  .amap-ctrl-base-layer {
    border-bottom-color: var(--a-map-control-divider);
  }

  // 信息窗体
  .amap-info-content {
    color: var(--a-map-panel-color);
    background-color: var(--a-map-panel-bg);
  }

  .amap-info-outer,
  .amap-menu-outer {
    background: var(--a-map-panel-bg);
  }

  .amap-info-close {
    color: var(--a-map-text-secondary);
  }

  .bottom-center .amap-info-sharp {
    border-top-color: var(--a-map-panel-bg);
  }

  .bottom-left .amap-info-sharp {
    border-color: transparent var(--a-map-panel-bg);
  }

  .bottom-right .amap-info-sharp {
    border-top-color: var(--a-map-panel-bg);
  }

  .middle-left .amap-info-sharp {
    border-right-color: var(--a-map-panel-bg);
  }

  .middle-right .amap-info-sharp {
    border-left-color: var(--a-map-panel-bg);
  }

  .top-left .amap-info-sharp,
  .top-right .amap-info-sharp,
  .top-center .amap-info-sharp {
    border-bottom-color: var(--a-map-panel-bg);
  }

  // 覆盖物文字标注
  .amap-marker-label {
    color: var(--a-map-panel-color);
    background-color: var(--a-map-panel-bg);
    border-color: var(--a-map-control-border);
  }

  // 高德原生方向盘控件为浅色精灵图，深色模式下默认反色
  .amap-controlbar .amap-luopan {
    filter: var(--a-map-controlbar-filter);
  }
}

// 输入提示下拉框挂载在 body 下，需使用全局选择器
.amap-sug-result {
  color: var(--a-map-panel-color);
  background-color: var(--a-map-panel-bg);
  border-color: var(--a-map-control-border);

  .auto-item:hover {
    background-color: var(--a-map-panel-hover);
  }

  .auto-item-span {
    color: var(--a-map-text-secondary);
  }
}
</style>
