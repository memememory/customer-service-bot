import { getBaseUrlPrefix, isLocalMode, isProdMode } from '@/utils/env';
import { clearToken } from '@/common/auth';

/**
 * @description: 获取当前UM登录的UM_DOMAIN
 * @returns: String
 */
export const getUmDomain = (): string => {
  // 使用环境变量配置 SSO 域名，避免硬编码
  // 生产环境：NEXT_PUBLIC_SSO_DOMAIN_PROD
  // 测试环境：NEXT_PUBLIC_SSO_DOMAIN_UAT
  let umDomain = process.env.NEXT_PUBLIC_SSO_DOMAIN_PROD || '';
  if (!isProdMode() || isLocalMode()) {
    umDomain = process.env.NEXT_PUBLIC_SSO_DOMAIN_UAT || '';
  }
  return umDomain;
};

/**
 * 获取请求带前缀的url
 * @returns {string}
 */

export function prefixUrl(): string {
  const baseUrlPrefix = getBaseUrlPrefix();
  return `${location.origin}${baseUrlPrefix}/`;
}

/**
 * 获取UM登录的url
 * @returns {string}
 */

export function getUmUrl(): string {
  const url: string = prefixUrl();
  return `${url}reload`;
}

export const useUm = () => {
  /**
   * @description 登入方法
   * @param url 登录成功后的回调地址
   * @return void
   * **/
  const loginIn = (originalUrl:string): void => {
    // todo 清空登录态相关
    clearToken();
    sessionStorage.clear();

    if (typeof window === 'undefined') {
      return;
    }

    const umDomain = getUmDomain();

    // 步骤1：UM登录成功后回调后台接口
    // 步骤1：示例地址 url = http://10.107.105.142:8080/ciss-web/umLoginCheck  (检查UM地址)
    const url = getUmUrl();
    // console.log('====umUrl======',url);
    
    // 步骤2：UM登录成功后回调后台接口 + 后台接口验证登录态成功后回调的前端地址（当前网页地址）
    // 步骤2：示例 serviceUrl(encode) = http://10.107.105.142:8080/ciss-web/umLoginCheck?originalUrl=http%253A%252F%252F10.107.105.142%253A8080%252Fciss-static%252F%2523%252F
    // 步骤2：示例 serviceUrl(decode) = http://10.107.105.142:8080/ciss-web/umLoginCheck?originalUrl=http%3A%2F%2F10.107.105.142%3A8080%2Fciss-static%2F%23%2F
    // 步骤2：示例 originalUrl(encode) = http%3A%2F%2F10.107.105.142%3A8080%2Fciss-static%2F%23%2F
    // 步骤2：示例 originalUrl(decode) = http://10.107.105.142:8080/ciss-static/#/  (访问页面地址)
    // const serviceUrl = encodeURI(`${url}?originalUrl=${encodeURIComponent(window.location.href)}`);
    const serviceUrl = encodeURI(`${url}?originalUrl=${encodeURIComponent(originalUrl || '')}`);
    // console.log('=====um==serviceUrl',serviceUrl)
    // 步骤3：跳转到：UM登录地址 + UM登录成功后回调后台接口 + 后台接口验证登录态成功后回调的前端地址（当前网页地址）
    // 步骤3：示例 href = http://10.107.96.180:8080/cas/login?service=${serviceUrl}
    console.log('======um登录最终跳转链接：', `${umDomain}/cas/login?service=${serviceUrl}`);

    window.location.href = `${umDomain}/cas/login?service=${serviceUrl}`;
    
  };

  /**
   * @description 登出方法
   * @return void
   * **/
  const loginOut = (service = ''): void => {
    if (typeof window === 'undefined') {
      return;
    }
    const umDomain = getUmDomain();
    const url = `${umDomain}/cas/logout?service=` + `${service || window.location.href}`;
    window.location.replace(url);
  };

  return {
    loginIn,
    loginOut
  };
};
