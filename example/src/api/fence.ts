import { http } from './request';
import type { Fence, Status } from '@/model/fence';

const sid = import.meta.env.VITE_AMAP_TRACK_SID as string;

const FORM_HEADERS = {
  'Content-type': 'application/x-www-form-urlencoded',
};

type FormValue = string | number | undefined | null;

/** 过滤空值并序列化为表单字符串 */
const toForm = (data: Record<string, FormValue>) => {
  const search = new URLSearchParams();
  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      search.set(key, String(value));
    }
  });
  return search.toString();
};

const post = <T>(url: string, data: Record<string, FormValue>) =>
  http.post<T>(url, toForm(data), { headers: FORM_HEADERS });

type FenceBasePayload = {
  name: string;
  desc?: string;
};

export type AddFencePayload =
  | (FenceBasePayload & {
      type: 'circle';
      center: string;
      radius: number | string;
    })
  | (FenceBasePayload & { type: 'polygon'; points: string });

export type UpdateFencePayload =
  | (FenceBasePayload & {
      type: 'circle';
      gfid: number;
      center: string;
      radius: number | string;
    })
  | (FenceBasePayload & { type: 'polygon'; gfid: number; points: string });

export type ListFencesParams = {
  gfids?: number[];
  page?: number;
  pagesize?: number;
};

export type FenceList = {
  count: number;
  results: Fence[];
};

/** 后端返回的围栏未带类型，依据 shape 补齐，供 AMapVector 渲染 */
const toFence = (fence: Fence): Fence => {
  const shape = (fence.shape ?? {}) as Record<string, unknown>;
  const type = Object.hasOwn(shape, 'radius') ? 'circle' : 'polygon';
  return { ...fence, type, shape: { ...shape, type } };
};

/**
 * 创建围栏
 * @see https://lbs.amap.com/api/track/lieying-kaifa/api/track_fence#t2
 */
export const addFence = (payload: AddFencePayload) => {
  const { name, desc = '', type } = payload;
  return type === 'circle'
    ? post<{ gfid: number }>('/add/circle', {
        sid,
        name,
        desc,
        center: payload.center,
        radius: payload.radius,
      })
    : post<{ gfid: number }>('/add/polygon', {
        sid,
        name,
        desc,
        points: payload.points,
      });
};

/**
 * 更新围栏
 * @see https://lbs.amap.com/api/track/lieying-kaifa/api/track_fence#t6
 */
export const updateFence = (payload: UpdateFencePayload) => {
  const { gfid, name, desc = '', type } = payload;
  return type === 'circle'
    ? post<void>('/update/circle', {
        sid,
        gfid,
        name,
        desc,
        center: payload.center,
        radius: payload.radius,
      })
    : post<void>('/update/polygon', {
        sid,
        gfid,
        name,
        desc,
        points: payload.points,
      });
};

/**
 * 删除围栏
 * @see https://lbs.amap.com/api/track/lieying-kaifa/api/track_fence#t10
 */
export const removeFences = (gfids: number[]) =>
  post<{ gfids: number[] }>('/delete', { sid, gfids: gfids.join(',') });

/**
 * 查询围栏列表
 * @see https://lbs.amap.com/api/track/lieying-kaifa/api/track_fence#t11
 */
export const listFences = async ({
  gfids,
  page = 1,
  pagesize = 50,
}: ListFencesParams = {}): Promise<FenceList> => {
  const { results, ...rest } = await http.get<FenceList>('/list', {
    params: {
      sid,
      outputshape: '1',
      ...(gfids?.length ? { gfids: gfids.join(',') } : {}),
      page,
      pagesize,
    },
  });

  return { results: results.map(toFence), ...rest };
};

/** 查询单个围栏详情，不存在时返回 null */
export const detailFence = async (gfid: number) => {
  const { results } = await listFences({ gfids: [gfid] });
  return results[0] ?? null;
};

/**
 * 查询指定坐标与围栏的关系
 * @see https://lbs.amap.com/api/track/lieying-kaifa/api/fence_status#t3
 */
export const fencesByLocation = ({
  location,
  gfids,
  page = 1,
  pagesize = 50,
}: {
  location: number[];
  gfids?: number[];
  page?: number;
  pagesize?: number;
}) =>
  http.get<{ count: number; results: Status[] }>('/status/location', {
    params: {
      sid,
      location: location.join(','),
      ...(gfids?.length ? { gfids: gfids.join(',') } : {}),
      page,
      pagesize,
    },
  });

/** 判断指定坐标是否落在任一围栏内 */
export const isWithinFences = async ({
  location,
  gfids,
}: {
  location: number[];
  gfids?: number[];
}) => {
  const { results } = await fencesByLocation({ location, gfids });
  return results.some(({ in: isIn }) => `${isIn}` === '1');
};
