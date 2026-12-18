import { ref } from 'vue';
import { fetchInputTips } from '@/api';
import type { Tip } from '@/model/inputtips';

/** 输入提示搜索，维护结果、加载与错误状态 */
export function useInputTips() {
  const tips = ref<Tip[]>([]);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const search = async (keyword: string) => {
    const value = keyword.trim();
    error.value = null;

    if (!value) {
      tips.value = [];
      return;
    }

    loading.value = true;

    try {
      tips.value = await fetchInputTips({ keywords: value });
    } catch (e) {
      tips.value = [];
      error.value = e instanceof Error ? e : new Error(String(e));
    } finally {
      loading.value = false;
    }
  };

  return { tips, loading, error, search };
}
