import type { App, Component, Plugin } from 'vue';

export type WithInstall<T extends Component> = T &
  Plugin & {
    name?: string;
    plugins: string[];
  };

export const withInstall = <T extends Component>(
  comp: T,
  plugins: string[] = [],
): WithInstall<T> => {
  const component = comp as WithInstall<T>;

  component.plugins = plugins;
  component.install = (app: App) => {
    if (component.name) {
      app.component(component.name, component);
    }
  };

  return component;
};
