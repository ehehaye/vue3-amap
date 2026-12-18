import { mergeConfig, loadEnv, defineConfig, type UserConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import eslint from 'vite-plugin-eslint2';
import svgLoader from 'vite-svg-loader';
import path from 'path';
import { codeInspectorPlugin } from 'code-inspector-plugin';
import TurboConsole from 'unplugin-turbo-console/vite';
import pkg from './package.json';

const resolve = (...paths: string[]) => path.resolve(__dirname, ...paths);

export const commonConfig: UserConfig = {
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  plugins: [
    eslint({
      cache: false,
      exclude: [
        '**/node_modules/**',
        '**/dist/**',
        '**/es/**',
        './types/amap/**',
      ],
    }),
    svgLoader(),
    vue(),
    codeInspectorPlugin({
      bundler: 'vite',
    }),
    TurboConsole({
      launchEditor: {
        specifiedEditor: 'code',
      },
      highlight: {
        extendedPathFileNames: ['index'],
      },
      server: {
        port: 3890,
      },
    }),
  ],
  resolve: {
    alias: {
      '@': resolve('example/src'),
      '~': resolve('src'),
    },
  },
};

export default defineConfig(({ mode }) => {
  process.env = { ...process.env, ...loadEnv(mode, process.cwd()) };

  const esDir = resolve('es');
  const distDir = resolve('dist');

  return mergeConfig(
    commonConfig,
    {
      build: {
        emptyOutDir: true,
        copyPublicDir: false,
        sourcemap: false,
        outDir: distDir,
        lib: {
          cssFileName: 'index',
          entry: [resolve('src/index.ts')],
        },
        rollupOptions: {
          output: [
            {
              format: 'es',
              entryFileNames: '[name].js',
              preserveModules: true,
              exports: undefined,
              dir: esDir,
              preserveModulesRoot: 'src',
            },
            {
              format: 'es',
              entryFileNames: '[name].js',
              preserveModules: false,
              exports: undefined,
              dir: distDir,
            },
          ],
          external: [
            ...Object.keys(pkg.peerDependencies),
            ...Object.keys(pkg.dependencies),
          ],
        },
      },
    },
    true,
  );
});
