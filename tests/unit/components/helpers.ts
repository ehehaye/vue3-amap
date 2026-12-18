import { defineComponent, h } from 'vue';
import type { Component } from 'vue';
import { mount } from '@vue/test-utils';
import type { AMapProvider } from '~/components/Map/composable';
import { useProvideMap } from '~/components/Map/composable';

export const mountWithMap = (
  component: Component,
  provider: AMapProvider,
  props: Record<string, unknown> = {},
) =>
  mount(
    defineComponent({
      setup() {
        useProvideMap(provider);
        return () => h(component, props);
      },
    }),
  );
