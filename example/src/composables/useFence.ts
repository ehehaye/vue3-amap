import { ref } from 'vue';
import {
  addFence,
  detailFence,
  isWithinFences,
  listFences,
  removeFences,
  updateFence,
} from '@/api';
import type {
  AddFencePayload,
  ListFencesParams,
  UpdateFencePayload,
} from '@/api';
import type { Fence } from '@/model/fence';

/** 围栏列表数据与请求状态 */
export function useFenceList(initialParams: ListFencesParams = {}) {
  const fences = ref<Fence[]>([]);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const refresh = async (params: ListFencesParams = initialParams) => {
    loading.value = true;
    error.value = null;

    try {
      const { results } = await listFences(params);
      fences.value = results;
    } catch (e) {
      error.value = e instanceof Error ? e : new Error(String(e));
    } finally {
      loading.value = false;
    }
  };

  return { fences, loading, error, refresh };
}

/** 单个围栏详情加载 */
export function useFenceDetail() {
  const loading = ref(false);

  const load = async (gfid: number) => {
    loading.value = true;

    try {
      return await detailFence(gfid);
    } finally {
      loading.value = false;
    }
  };

  return { loading, load };
}

/** 围栏写操作，统一维护提交态 */
export function useFenceActions() {
  const loading = ref(false);

  const run = async <T>(action: () => Promise<T>) => {
    loading.value = true;

    try {
      return await action();
    } finally {
      loading.value = false;
    }
  };

  const add = (payload: AddFencePayload) => run(() => addFence(payload));
  const update = (payload: UpdateFencePayload) =>
    run(() => updateFence(payload));
  const remove = (gfids: number[]) => run(() => removeFences(gfids));

  return { loading, add, update, remove };
}

/** 判断指定坐标是否落在围栏内 */
export function useFenceCheck() {
  const loading = ref(false);

  const check = async (params: { location: number[]; gfids?: number[] }) => {
    loading.value = true;

    try {
      return await isWithinFences(params);
    } finally {
      loading.value = false;
    }
  };

  return { loading, check };
}
