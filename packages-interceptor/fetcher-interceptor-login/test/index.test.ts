/**
 * @vitest-environment jsdom
 */
import {
  describe,
  expect,
  test,
  beforeEach,
  vi
} from 'vitest';
import fetchMock from 'fetch-mock';

import factory, {
  FetcherErrorName,
  FetcherError
} from '@fetchx/fetcher-core';
import fetcherAdapterWeb from '@fetchx/fetcher-adapter-web';

import interceptLogin from '../src';

interface IResult {
  data: unknown;
}

const API_URL_NEED_LOGIN = '/api/error/need-login';
const API_URL_NO_CODE = '/api/error/no-code';
const CODE_NEED_LOGIN = 'NeedLogin';

const fetcher = factory(fetcherAdapterWeb);
let loggedIn = false;
let willCancelLogin = false;

fetcher.interceptResponse((result, config) => { // 模拟 intercept biz
  if (loggedIn) {
    return (result as IResult).data;
  }
  
  if (config.url === API_URL_NO_CODE) {
    const err: FetcherError = new Error('Please login');
    
    err.name = FetcherErrorName.BIZ;
    
    throw err;
  }
  
  const err: FetcherError = new Error('Please login');
  
  err.name = FetcherErrorName.BIZ;
  err.code = CODE_NEED_LOGIN;
  
  throw err;
});

const needLogin = vi.fn().mockImplementation((code: string): boolean => {
  return code === CODE_NEED_LOGIN;
});

const doLogin = vi.fn().mockImplementation(() => {
  return new Promise<true>((resolve, reject) => {
    setTimeout(() => {
      if (willCancelLogin) {
        reject(new Error('Cancelled'));
      } else {
        loggedIn = true;
        resolve(true);
      }
    }, 200);
  });
});

interceptLogin(fetcher, {
  needLogin,
  doLogin
});

describe('fetcherInterceptorLogin', () => {
  beforeEach(() => {
    fetchMock.clearHistory();
    fetchMock.removeRoutes();
    fetchMock.mockGlobal();
    
    loggedIn = false;
    willCancelLogin = false;
    needLogin.mockClear();
    doLogin.mockClear();
    
    fetchMock.route(API_URL_NEED_LOGIN, {
      data: 'logged'
    });
    
    fetchMock.route(API_URL_NO_CODE, {
      data: 'logged'
    });
  });
  
  test('will auto login', async () => {
    expect(await fetcher.get(API_URL_NEED_LOGIN)).toBe('logged');
    
    expect(needLogin).toHaveBeenCalledTimes(1);
    expect(doLogin).toHaveBeenCalledTimes(1);
  });
  
  test('doLogin is singleton', async () => {
    expect(await Promise.all([
      fetcher.get(API_URL_NEED_LOGIN),
      fetcher.get(API_URL_NEED_LOGIN),
      fetcher.get(API_URL_NEED_LOGIN)
    ])).toEqual([
      'logged',
      'logged',
      'logged'
    ]);
    
    expect(needLogin).toHaveBeenCalledTimes(3);
    expect(doLogin).toHaveBeenCalledTimes(1);
  });
  
  test('login cancel will transform error', async () => {
    willCancelLogin = true;
    
    expect(await fetcher.get(API_URL_NEED_LOGIN).catch((err: unknown) => (err as FetcherError).name)).toBe(FetcherErrorName.LOGIN_CANCELLED);
    
    expect(needLogin).toHaveBeenCalledTimes(1);
    expect(doLogin).toHaveBeenCalledTimes(1);
  });
  
  test('will auto login when needLogin is a string', async () => {
    const fetcherWithStringNeedLogin = factory(fetcherAdapterWeb);
    
    fetcherWithStringNeedLogin.interceptResponse(result => {
      if (loggedIn) {
        return (result as IResult).data;
      }
      
      const err: FetcherError = new Error('Please login');
      
      err.name = FetcherErrorName.BIZ;
      err.code = CODE_NEED_LOGIN;
      
      throw err;
    });
    
    interceptLogin(fetcherWithStringNeedLogin, {
      needLogin: CODE_NEED_LOGIN,
      doLogin
    });
    
    expect(await fetcherWithStringNeedLogin.get(API_URL_NEED_LOGIN)).toBe('logged');
    expect(needLogin).not.toHaveBeenCalled();
    expect(doLogin).toHaveBeenCalledTimes(1);
  });
  
  test('will not doLogin when url is ignored by string', async () => {
    const fetcherWithIgnore = factory(fetcherAdapterWeb);
    
    fetcherWithIgnore.interceptResponse(result => {
      if (loggedIn) {
        return (result as IResult).data;
      }
      
      const err: FetcherError = new Error('Please login');
      
      err.name = FetcherErrorName.BIZ;
      err.code = CODE_NEED_LOGIN;
      
      throw err;
    });
    
    interceptLogin(fetcherWithIgnore, {
      needLogin,
      ignore: API_URL_NEED_LOGIN,
      doLogin
    });
    
    expect(await fetcherWithIgnore.get(API_URL_NEED_LOGIN).catch((err: unknown) => (err as FetcherError).name)).toBe(FetcherErrorName.LOGIN_IGNORED);
    expect(doLogin).toHaveBeenCalledTimes(0);
  });
  
  test('will not doLogin when url is ignored by array', async () => {
    const fetcherWithIgnore = factory(fetcherAdapterWeb);
    
    fetcherWithIgnore.interceptResponse(result => {
      if (loggedIn) {
        return (result as IResult).data;
      }
      
      const err: FetcherError = new Error('Please login');
      
      err.name = FetcherErrorName.BIZ;
      err.code = CODE_NEED_LOGIN;
      
      throw err;
    });
    
    interceptLogin(fetcherWithIgnore, {
      needLogin,
      ignore: ['/api/others', API_URL_NEED_LOGIN],
      doLogin
    });
    
    expect(await fetcherWithIgnore.get(API_URL_NEED_LOGIN).catch((err: unknown) => (err as FetcherError).name)).toBe(FetcherErrorName.LOGIN_IGNORED);
    expect(doLogin).toHaveBeenCalledTimes(0);
  });
  
  test('will doLogin when url is not in ignore', async () => {
    const fetcherWithIgnore = factory(fetcherAdapterWeb);
    
    fetcherWithIgnore.interceptResponse(result => {
      if (loggedIn) {
        return (result as IResult).data;
      }
      
      const err: FetcherError = new Error('Please login');
      
      err.name = FetcherErrorName.BIZ;
      err.code = CODE_NEED_LOGIN;
      
      throw err;
    });
    
    interceptLogin(fetcherWithIgnore, {
      needLogin,
      ignore: ['/api/others'],
      doLogin
    });
    
    expect(await fetcherWithIgnore.get(API_URL_NEED_LOGIN)).toBe('logged');
    expect(doLogin).toHaveBeenCalledTimes(1);
  });
  
  test('will not doLogin when url is ignored by regexp', async () => {
    const fetcherWithIgnore = factory(fetcherAdapterWeb);
    
    fetcherWithIgnore.interceptResponse(result => {
      if (loggedIn) {
        return (result as IResult).data;
      }
      
      const err: FetcherError = new Error('Please login');
      
      err.name = FetcherErrorName.BIZ;
      err.code = CODE_NEED_LOGIN;
      
      throw err;
    });
    
    interceptLogin(fetcherWithIgnore, {
      needLogin,
      ignore: /\/api\/error\//,
      doLogin
    });
    
    expect(await fetcherWithIgnore.get(API_URL_NEED_LOGIN).catch((err: unknown) => (err as FetcherError).name)).toBe(FetcherErrorName.LOGIN_IGNORED);
    expect(doLogin).toHaveBeenCalledTimes(0);
  });
  
  test('will not doLogin when url is ignored by array with regexp', async () => {
    const fetcherWithIgnore = factory(fetcherAdapterWeb);
    
    fetcherWithIgnore.interceptResponse(result => {
      if (loggedIn) {
        return (result as IResult).data;
      }
      
      const err: FetcherError = new Error('Please login');
      
      err.name = FetcherErrorName.BIZ;
      err.code = CODE_NEED_LOGIN;
      
      throw err;
    });
    
    interceptLogin(fetcherWithIgnore, {
      needLogin,
      ignore: ['/api/others', /\/need-login$/],
      doLogin
    });
    
    expect(await fetcherWithIgnore.get(API_URL_NEED_LOGIN).catch((err: unknown) => (err as FetcherError).name)).toBe(FetcherErrorName.LOGIN_IGNORED);
    expect(doLogin).toHaveBeenCalledTimes(0);
  });
  
  test('will doLogin when url is not matched by regexp ignore', async () => {
    const fetcherWithIgnore = factory(fetcherAdapterWeb);
    
    fetcherWithIgnore.interceptResponse(result => {
      if (loggedIn) {
        return (result as IResult).data;
      }
      
      const err: FetcherError = new Error('Please login');
      
      err.name = FetcherErrorName.BIZ;
      err.code = CODE_NEED_LOGIN;
      
      throw err;
    });
    
    interceptLogin(fetcherWithIgnore, {
      needLogin,
      ignore: /\/api\/others\//,
      doLogin
    });
    
    expect(await fetcherWithIgnore.get(API_URL_NEED_LOGIN)).toBe('logged');
    expect(doLogin).toHaveBeenCalledTimes(1);
  });
  
  test('error with no code will not doLogin', async () => {
    expect(await fetcher.get(API_URL_NO_CODE).catch((err: unknown) => (err as FetcherError).name)).toBe(FetcherErrorName.BIZ);
    expect(await fetcher.get(API_URL_NO_CODE).catch((err: unknown) => (err as FetcherError).code)).toBeUndefined();
    
    expect(needLogin).toHaveBeenCalledTimes(2);
    expect(doLogin).toHaveBeenCalledTimes(0);
  });
});
