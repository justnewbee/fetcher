import {
  FetcherError
} from '@fetchx/fetcher-core';

import {
  TFetcherInterceptorLoginIgnore
} from '../types';

export default function isLoginIgnored(error: FetcherError, ignore?: TFetcherInterceptorLoginIgnore): boolean {
  const url = error.config?.url;
  
  if (!ignore || !url) {
    return false;
  }
  
  return (Array.isArray(ignore) ? ignore : [ignore]).some(v => {
    if (v instanceof RegExp) {
      v.lastIndex = 0; // 避免带 g / y 标志的正则因 lastIndex 累积而漏判
      
      return v.test(url);
    }
    
    return v === url;
  });
}
