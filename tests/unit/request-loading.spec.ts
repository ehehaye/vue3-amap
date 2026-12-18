import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import MockAdapter from 'axios-mock-adapter';
import { globalLoading } from '@/utils/share';
import { http, httpClient } from '@/api/request';

vi.mock('ant-design-vue', () => ({
  message: { error: vi.fn() },
}));

type Resolver = (value: [number, unknown]) => void;

// 手动控制每个响应的返回时机，用来模拟并发请求乱序返回
const pending: Resolver[] = [];

const delayReply = () =>
  new Promise<[number, unknown]>((resolve) => {
    pending.push(resolve);
  });

const OK: [number, unknown] = [200, { errmsg: 'OK', data: null }];

describe('request loading', () => {
  let adapter: MockAdapter;

  beforeEach(() => {
    pending.length = 0;
    adapter = new MockAdapter(httpClient);
    adapter.onGet(/\/slow$/).reply(delayReply);
  });

  afterEach(() => {
    adapter.restore();
  });

  it('stays loading until the last concurrent request settles', async () => {
    const first = http.get('/slow');
    const second = http.get('/slow');

    expect(globalLoading.value).toBe(true);
    await vi.waitFor(() => expect(pending).toHaveLength(2));

    // 先返回的请求不应关闭全局 loading
    pending[0](OK);
    await first;
    expect(globalLoading.value).toBe(true);

    // 最后一个请求结束才关闭
    pending[1](OK);
    await second;
    expect(globalLoading.value).toBe(false);
  });

  it('closes loading when a request fails', async () => {
    adapter.onGet(/\/error$/).reply(500);

    await expect(http.get('/error')).rejects.toThrow();
    expect(globalLoading.value).toBe(false);
  });

  it('closes loading when the api returns an error envelope', async () => {
    adapter
      .onGet(/\/business-error$/)
      .reply(200, { errmsg: 'FAIL', errdetail: '参数错误', data: null });

    await expect(http.get('/business-error')).rejects.toThrow('参数错误');
    expect(globalLoading.value).toBe(false);
  });
});
