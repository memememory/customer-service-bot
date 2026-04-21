'use client';

/**
 * 获得url前缀，区分环境
 */
export function getBaseUrlPrefix(): string {
  return process.env.NEXT_PUBLIC_PATH;
}


/**
 * 当前是否是 development 环境 (本地开发环境 + 部署的测试环境)
 */
export function isDevelopmentMode(): boolean {
  return !isProdMode();
}

/**
 * 当前是否是生产环境
 */
export function isProdMode() {
  return !window.location.hostname.includes('.test.');
}

/**
 * 当前部署环境是否本地环启动环境
 */
export function isLocalMode() {  
  return process.env.NODE_ENV.indexOf('production') === -1;
}

// 获取当前websocket协议，ws还是wss
export const getWebsocketProtocol = ()=>{
    if (location.protocol === 'https:') {
        return 'wss:'
    }else {
        return 'ws:'
    }
}

