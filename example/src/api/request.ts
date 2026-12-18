import axios from 'axios';
import type { AxiosRequestConfig } from 'axios';
import { message } from 'ant-design-vue';
import { startLoading, stopLoading } from '@/utils/share';

/** 后端统一响应结构 */
type ApiEnvelope<T> = {
  errmsg: string;
  errdetail?: string;
  data: T;
};

/** 共享的 axios 实例，mock 适配器也挂载在它上面 */
export const httpClient = axios.create({
  baseURL: `${import.meta.env.VITE_AMAP_BACKEND}/geofence`,
  timeout: 15_000,
});

httpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!axios.isCancel(error)) {
      message.error(error.message);
    }
    return Promise.reject(error);
  },
);

/**
 * 发起请求并拆解业务信封，业务失败时统一提示。
 *
 * loading 在单次调用的生命周期内配对起止，并发请求的响应顺序不影响计数；
 * 若把 start/stop 拆到请求/响应两个拦截器里，拦截器顺序变化或请求绕过
 * 拦截器都会让计数失配。
 */
async function request<T>(config: AxiosRequestConfig): Promise<T> {
  startLoading();

  try {
    const { data } = await httpClient.request<ApiEnvelope<T>>(config);

    if (data.errmsg === 'OK') {
      return data.data;
    }

    const errmsg = data.errdetail || data.errmsg;
    message.error(errmsg);
    throw new Error(errmsg);
  } finally {
    stopLoading();
  }
}

export const http = {
  get: <T>(url: string, config?: AxiosRequestConfig) =>
    request<T>({ ...config, method: 'GET', url }),
  post: <T>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    request<T>({ ...config, method: 'POST', url, data }),
};
