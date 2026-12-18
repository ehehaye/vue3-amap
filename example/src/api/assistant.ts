import { message } from 'ant-design-vue';
import { ERR_DESC_MAP } from '@rthx/vue3-amap';
import type { Tip } from '@/model/inputtips';

type InputTipsResponse = {
  info: string;
  tips: Tip[];
};

/**
 * 输入提示
 * @see https://lbs.amap.com/api/webservice/guide/api-advanced/inputtips
 */
export const fetchInputTips = async ({
  keywords,
}: {
  keywords: string;
}): Promise<Tip[]> => {
  const query = new URLSearchParams({ keywords }).toString();
  const res = await fetch(
    `${import.meta.env.VITE_AMAP_BACKEND}/inputtips?${query}`,
  );
  const data: InputTipsResponse = await res.json();

  if (data.info === 'OK') return data.tips;

  message.error(ERR_DESC_MAP[data.info] ?? data.info);
  return [];
};
