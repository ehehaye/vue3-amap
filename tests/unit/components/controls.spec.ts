import { describe, expect, it, vi } from 'vitest';
import AMapScale from '~/components/Scale/index.vue';
import AMapToolbar from '~/components/Toolbar/index.vue';
import { mountWithMap } from './helpers';

const createControlMock = () => {
  const scale = { type: 'scale' };
  const toolbar = { type: 'toolbar' };
  const Scale = vi.fn(function (this: unknown) {
    return scale;
  });
  const ToolBar = vi.fn(function (this: unknown) {
    return toolbar;
  });

  return {
    scale,
    toolbar,
    Scale,
    ToolBar,
    AMap: { Scale, ToolBar } as unknown as typeof AMap,
  };
};

describe('AMapScale', () => {
  it('registers the default scale control and removes it on unmount', () => {
    const { scale, Scale, AMap } = createControlMock();
    const map = {
      addControl: vi.fn(),
      remove: vi.fn(),
    };

    const wrapper = mountWithMap(AMapScale, {
      AMap,
      map: map as unknown as AMap.Map,
    });

    expect(Scale).toHaveBeenCalledWith({
      position: { bottom: '50px', left: '40px' },
    });
    expect(map.addControl).toHaveBeenCalledWith(scale);

    wrapper.unmount();

    expect(map.remove).toHaveBeenCalledWith(scale);
  });

  it('passes a custom position to the scale control', () => {
    const { Scale, AMap } = createControlMock();
    const map = {
      addControl: vi.fn(),
      remove: vi.fn(),
    };

    mountWithMap(
      AMapScale,
      { AMap, map: map as unknown as AMap.Map },
      { position: { bottom: '10px', right: '20px' } },
    );

    expect(Scale).toHaveBeenCalledWith({
      position: { bottom: '10px', right: '20px' },
    });
  });
});

describe('AMapToolbar', () => {
  it('registers the default toolbar and removes it on unmount', () => {
    const { toolbar, ToolBar, AMap } = createControlMock();
    const map = {
      addControl: vi.fn(),
      remove: vi.fn(),
    };

    const wrapper = mountWithMap(AMapToolbar, {
      AMap,
      map: map as unknown as AMap.Map,
    });

    expect(ToolBar).toHaveBeenCalledWith({
      position: { top: '40px', left: '40px' },
    });
    expect(map.addControl).toHaveBeenCalledWith(toolbar);

    wrapper.unmount();

    expect(map.remove).toHaveBeenCalledWith(toolbar);
  });
});
