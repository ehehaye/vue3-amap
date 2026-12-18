import { beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { flushPromises, mount } from '@vue/test-utils';
import AMapLoader from '@amap/amap-jsapi-loader';
import AMapMap from '~/components/Map/index.vue';

vi.mock('@amap/amap-jsapi-loader', () => ({
  default: {
    load: vi.fn(),
  },
}));

const createMapMock = () => {
  const completeHandlers: Array<() => void> = [];
  const options: Array<Record<string, unknown>> = [];
  const map = {
    on: vi.fn((event: string, handler: () => void) => {
      if (event === 'complete') completeHandlers.push(handler);
    }),
    setMapStyle: vi.fn(),
    destroy: vi.fn(),
  };
  const Map = vi.fn(function (
    this: unknown,
    container: unknown,
    opts: Record<string, unknown>,
  ) {
    options.push({ container, opts });
    return map;
  });

  return {
    map,
    completeHandlers,
    options,
    AMap: { Map } as unknown as typeof AMap,
  };
};

describe('AMapMap', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates the map, renders the slot after complete, and destroys on unmount', async () => {
    const { map, completeHandlers, options, AMap } = createMapMock();
    vi.mocked(AMapLoader.load).mockResolvedValue(AMap);

    const wrapper = mount(AMapMap, {
      slots: {
        default: '<div data-test="slot">ready</div>',
      },
    });

    expect(wrapper.find('[data-test="slot"]').exists()).toBe(false);

    await flushPromises();

    expect(options).toHaveLength(1);
    expect(options[0].opts).toMatchObject({
      resizeEnable: true,
      zoom: 12,
      mapStyle: 'amap://styles/normal',
    });
    expect(wrapper.find('[data-test="slot"]').exists()).toBe(false);

    completeHandlers[0]?.();
    await nextTick();

    expect(wrapper.find('[data-test="slot"]').exists()).toBe(true);
    expect(wrapper.emitted('complete')).toHaveLength(1);

    wrapper.unmount();
    await nextTick();

    expect(map.destroy).toHaveBeenCalled();
  });

  it('updates the map style when mapStyle changes', async () => {
    const { map, AMap } = createMapMock();
    vi.mocked(AMapLoader.load).mockResolvedValue(AMap);

    const wrapper = mount(AMapMap);
    await flushPromises();

    await wrapper.setProps({ mapStyle: 'dark' });

    expect(map.setMapStyle).toHaveBeenCalledWith('amap://styles/dark');
  });
});
