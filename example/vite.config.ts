import { resolve } from 'path';
import { mergeConfig, loadEnv, defineConfig } from 'vite';
import basicSsl from '@vitejs/plugin-basic-ssl';
import tailwindcss from '@tailwindcss/vite';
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
        // Tailwind 仅用于示例应用，不能加到根目录的 commonConfig
        tailwindcss(),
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
