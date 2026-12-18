import { resolve } from 'path';
import { mergeConfig, loadEnv, defineConfig } from 'vite';
import basicSsl from '@vitejs/plugin-basic-ssl';
import viteCompression from 'vite-plugin-compression';
import Components from 'unplugin-vue-components/vite';
import { AntDesignVueResolver } from 'unplugin-vue-components/resolvers';
import { commonConfig } from '../vite.config';

export default defineConfig(({ mode, command }) => {
  process.env = { ...process.env, ...loadEnv(mode, process.cwd()) };

  return mergeConfig(
    commonConfig,
    {
      plugins: [
        ...(command === 'serve' ? [basicSsl()] : []),
        Components({
          dts: true,
          resolvers: [
            AntDesignVueResolver({
              importStyle: false, // css in js
            }),
          ],
        }),
        ...(mode === 'production'
          ? [
              viteCompression({ ext: '.gz' }),
              viteCompression({
                ext: '.br',
                algorithm: 'brotliCompress',
              }),
            ]
          : []),
      ],
      resolve: {
        alias: {
          'axios/lib/adapters/xhr': resolve(
            __dirname,
            '../node_modules/axios/lib/adapters/xhr.js',
          ),
          '@rthx/vue3-amap': resolve(__dirname, '../src/index.ts'),
        },
      },
      server: {
        https: true,
      },
      optimizeDeps: {
        include: ['ant-design-vue/es'],
      },
    },
    true,
  );
});
