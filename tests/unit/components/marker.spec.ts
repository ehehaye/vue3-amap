import { describe, expect, it, vi } from 'vitest';
import { defineComponent, h, nextTick, ref } from 'vue';
import { mount } from '@vue/test-utils';
import AMapMarker from '~/components/Marker/index.vue';
import { useProvideMap } from '~/components/Map/composable';

const createMarkerMock = () => {
  const instance = {
    setPosition: vi.fn(),
    setTitle: vi.fn(),
    setzIndex: vi.fn(),
  };
  const options: Array<Record<string, unknown>> = [];

  const Marker = vi.fn(function (this: unknown, opts: Record<string, unknown>) {
    options.push(opts);
    return instance;
  });

  return {
    instance,
    options,
    AMap: { Marker } as unknown as typeof AMap,
  };
};

describe('AMapMarker', () => {
  it('creates a marker from props and removes it on unmount', () => {
    const { instance, options, AMap } = createMarkerMock();
    const map = {
      add: vi.fn(),
      remove: vi.fn(),
      setFitView: vi.fn(),
      getCenter: vi.fn(() => ({ lng: 104, lat: 30 })),
    };

    const wrapper = mount(
      defineComponent({
        setup() {
          useProvideMap({
            AMap,
            map: map as unknown as AMap.Map,
          });
          return () =>
            h(AMapMarker, {
              position: [104.06, 30.54],
              title: '测试点',
              zIndex: 200,
            });
        },
      }),
    );

    expect(options[0]).toMatchObject({
      map,
      position: [104.06, 30.54],
      title: '测试点',
      zIndex: 200,
    });
    expect(map.add).toHaveBeenCalledWith(instance);
    expect(map.setFitView).toHaveBeenCalled();

    wrapper.unmount();

    expect(map.remove).toHaveBeenCalledWith(instance);
  });

  it('updates marker options when props change', async () => {
    const { instance, AMap } = createMarkerMock();
    const map = {
      add: vi.fn(),
      remove: vi.fn(),
      setFitView: vi.fn(),
      getCenter: vi.fn(() => ({ lng: 104, lat: 30 })),
    };
    const position = ref<[number, number]>([104, 30]);
    const title = ref('旧标题');
    const zIndex = ref(100);

    mount(
      defineComponent({
        setup() {
          useProvideMap({
            AMap,
            map: map as unknown as AMap.Map,
          });
          return () =>
            h(AMapMarker, {
              position: position.value,
              title: title.value,
              zIndex: zIndex.value,
            });
        },
      }),
    );

    position.value = [105, 31];
    title.value = '新标题';
    zIndex.value = 300;
    await nextTick();

    expect(instance.setPosition).toHaveBeenCalledWith([105, 31]);
    expect(instance.setTitle).toHaveBeenCalledWith('新标题');
    expect(instance.setzIndex).toHaveBeenCalledWith(300);
  });
});
