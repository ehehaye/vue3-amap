<script lang="ts">
import {
  onBeforeUnmount,
  defineComponent,
  h,
  Comment,
  watch,
  computed,
  ComputedRef,
} from 'vue';
import type { PropType } from 'vue';
import { useInjectMap } from '~/components/Map/composable';

export default defineComponent({
  name: 'AMapMarker',
  props: {
    position: {
      type: Array as unknown as PropType<AMap.Vector2>,
      default: null,
    },
    title: {
      type: String,
      default: '',
    },
    zIndex: {
      type: Number,
      default: 100,
    },
    autoFitView: {
      type: Boolean,
      default: false,
    },
  },

  setup(props) {
    const { AMap, map } = useInjectMap();

    const position: ComputedRef<AMap.Vector2> = computed(() => {
      if (props.position?.length) {
        return props.position;
      }

      const { lng, lat } = map.getCenter();
      return [lng, lat];
    });

    const optionsRef = computed(() => {
      const { autoFitView, ...rest } = props;
      return {
        ...rest,
        position: position.value,
      };
    });

    const control = new AMap.Marker({
      map,
      ...optionsRef.value,
    });

    map.add(control);
    map.setFitView();

    watch(
      () => props.position,
      () => {
        control.setPosition(optionsRef.value.position);
        if (props.autoFitView) map.setFitView();
      },
      { deep: true },
    );

    watch(
      () => props.title,
      () => control.setTitle(optionsRef.value.title),
    );

    watch(
      () => props.zIndex,
      () => control.setzIndex(optionsRef.value.zIndex),
    );

    onBeforeUnmount(() => {
      map.remove(control);
    });

    return () => h(Comment);
  },
});
</script>
