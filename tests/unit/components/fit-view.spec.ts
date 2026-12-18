import { describe, expect, it, vi } from 'vitest';
import AMapFitView from '~/components/FitView/index.vue';
import { mountWithMap } from './helpers';

describe('AMapFitView', () => {
  it('calls map.setFitView when the button is clicked', async () => {
    const map = { setFitView: vi.fn() };
    const wrapper = mountWithMap(AMapFitView, {
      AMap: {} as typeof AMap,
      map: map as unknown as AMap.Map,
    });

    await wrapper.find('button').trigger('click');

    expect(map.setFitView).toHaveBeenCalledTimes(1);
  });
});
