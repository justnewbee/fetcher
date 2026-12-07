export { default } from './fetcher-factory';
export { default as fetcherSetup } from './fetcher-setup';

export * from '@fetchx/fetcher-core'; // eslint-disable-line import-x/export

export { default as interceptHeaders } from '@fetchx/fetcher-interceptor-headers';
export { default as interceptMerging } from '@fetchx/fetcher-interceptor-merging';
export {
  default as interceptSls,
  type FetcherInterceptorSlsOptions
} from '@fetchx/fetcher-interceptor-sls';
export {
  default as interceptLogin,
  type FetcherInterceptorLoginOptions
} from '@fetchx/fetcher-interceptor-login';

export type {
  FetcherInterceptorBizOptions
} from '@fetchx/fetcher-interceptor-biz';

export type {
  TFetcher as Fetcher, // eslint-disable-line import-x/export
  IFetcherConfigAugmented as FetcherConfig, // eslint-disable-line import-x/export
  IFetcherFactoryOptions as FetcherFactoryOptions
} from './types';
