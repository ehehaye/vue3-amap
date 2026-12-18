import { describe, expect, it, vi } from 'vitest';
import { defineComponent } from 'vue';
import type { App } from 'vue';
import { withInstall } from '~/utils';

const createAppMock = () => {
  const component = vi.fn();

  return {
    app: { component } as unknown as App,
    component,
  };
};

describe('withInstall', () => {
  it('attaches plugins and registers the named component', () => {
    const TestComponent = defineComponent({ name: 'TestComponent' });
    const installed = withInstall(TestComponent, ['AMap.Test']);

    expect(installed).toBe(TestComponent);
    expect(installed.plugins).toEqual(['AMap.Test']);

    const { app, component } = createAppMock();
    installed.install(app);

    expect(component).toHaveBeenCalledWith('TestComponent', TestComponent);
  });

  it('defaults plugins to an empty array', () => {
    const TestComponent = defineComponent({ name: 'TestComponent' });

    expect(withInstall(TestComponent).plugins).toEqual([]);
  });

  it('skips registration when the component has no name', () => {
    const installed = withInstall(defineComponent({}));
    const { app, component } = createAppMock();

    installed.install(app);

    expect(component).not.toHaveBeenCalled();
  });
});
