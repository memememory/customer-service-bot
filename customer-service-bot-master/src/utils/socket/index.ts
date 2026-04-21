import mitt from 'mitt';
import type { Emitter } from 'mitt';
import type { SocketEvents, IMData } from './type';
import { SerCodeBySend, SerCodeByOn } from './type';
import { Notification } from '@arco-design/web-react';

let notifyCount = 0;
let notificationInstance;
const notify = () => {
    notifyCount++;
    if (notificationInstance) {
        Notification.remove(notificationInstance);
    }
    notificationInstance = Notification.warning({
        title: '网络链接异常',
        content: '建议刷新页面!',
    });
};

export class SocketHub {
    private readonly heartbeatIntervalTime = 10 * 1000;
    private readonly heartbeatWaitTime = 3 * 1000;
    private readonly maxReconnectCount = 3;
    private reconnectCount = 0;
    private socket: WebSocket;
    // private sendParams: SendParams;
    private heartInterval: number;
    private heartTimeout: number;
    sessionId: string;
    voiceId: string;
    // 事件订阅功能
    public socketEvent: Emitter<SocketEvents> = mitt<SocketEvents>();

    public connect(url: string, onopen?: () => void) {
        return new Promise((resolve, reject) => {
            try {
                console.log('[WebSocket] 开始连接:', url);
                this.socket = new WebSocket(url);
                // this.socketEvent.all.clear()
                this.addEventListener();
                this.socket.onopen = () => {
                    console.log('[WebSocket] 连接成功, readyState:', this.socket.readyState);
                    resolve('open success');
                    onopen && onopen();
                };
            } catch (error) {
                console.error('[WebSocket] 连接失败:', error);
                reject(error);
            }
        });
    }

    // public setSendParams(val: SendParams) {
    //     this.sendParams = val;
    // }

    // 发送消息
    public sendMsg(code: string, info?: any): void {
        if (!this.socket) {
            console.warn('[WebSocket] socket不存在');
            this.socketEvent.emit(SerCodeByOn.CLOSE);
            return;
        }
        if (this.socket.readyState !== WebSocket.OPEN) {
            console.warn('[WebSocket] 无法发送消息, socket未打开, readyState:', this.socket.readyState);
            return;
        }
        const data = {
            code,
            ...info,
        };
        try {
            this.socket.send(JSON.stringify({ event: SerCodeBySend.TEXT, data }));
        } catch (error) {
            console.error('[WebSocket] 发送消息失败:', error);
            // 发送失败时不触发 CLOSE 事件，避免循环调用
        }
    }

    // 发送二进制流
    public send(data: any) {
        if (!this.socket) {
            console.warn('[WebSocket] socket不存在');
            this.socketEvent.emit(SerCodeByOn.CLOSE);
            return;
        }
        if (this.socket.readyState === WebSocket.OPEN) {
            console.log('[WebSocket] 发送音频数据, 大小:', data.byteLength, 'bytes');
            try {
                this.socket.send(data);
            } catch (error) {
                console.error('[WebSocket] 发送数据失败:', error);
                // 发送失败时不触发 CLOSE 事件，避免循环调用
            }
        } else {
            console.warn('[WebSocket] 无法发送数据, socket未打开, readyState:', this.socket.readyState);
            // 只有在 socket 状态为 OPEN 时才发送数据，其他状态不触发 CLOSE 事件
        }
    }

    private addEventListener(): void {
        // 防止重复添加事件监听器
        if (!this.socket) return;

        this.socket.onmessage = (messageEvent: MessageEvent<string | any>) => {
            try {
                if (!messageEvent.data) return;

                if (typeof messageEvent.data !== 'string') {
                    // 二进制信息
                    console.log('[WebSocket] 收到二进制数据(语音), 大小:', messageEvent.data.size || messageEvent.data.byteLength, 'bytes');
                    if (this.socketEvent) {
                        this.socketEvent.emit(SerCodeByOn.ARRAY_BUFFER, messageEvent);
                    }
                    return;
                } else {
                    // 文本流信息
                    const res: IMData = JSON.parse(messageEvent.data);
                    const { event, data } = res;
                    console.log('[WebSocket] 收到文本消息, event:', event, ', data:', data);
                    // 判断错误码
                    if (event === SerCodeByOn.READY) {
                        if (this.socketEvent) {
                            this.socketEvent.emit(SerCodeByOn.READY, data);
                        }
                    } else if (event === SerCodeByOn.CLOSE) {
                        console.log('[WebSocket] 收到关闭事件');
                        if (this.socketEvent) {
                            this.socketEvent.emit(SerCodeByOn.CLOSE, data);
                        }
                        this.close();
                    } else if (event === SerCodeByOn.SUCCESS) {
                        // 事件订阅
                        if (this.socketEvent) {
                            this.socketEvent.emit(SerCodeByOn.SUCCESS, data);
                        }
                    } else if (event === SerCodeByOn.TEXT_ASR) {
                        // 事件订阅
                        if (this.socketEvent) {
                            this.socketEvent.emit(SerCodeByOn.TEXT_ASR, data);
                        }
                    } else if (event === SerCodeByOn.TEXT_TTS) {
                        // 事件订阅
                        if (this.socketEvent) {
                            this.socketEvent.emit(SerCodeByOn.TEXT_TTS, data);
                        }
                    } else if (event === SerCodeByOn.START_ANSWER) {
                        // 事件订阅
                        if (this.socketEvent) {
                            this.socketEvent.emit(SerCodeByOn.START_ANSWER, data);
                        }
                    } else if (event === SerCodeByOn.TEXT_SYS) {
                        // 事件订阅
                        if (this.socketEvent) {
                            this.socketEvent.emit(SerCodeByOn.TEXT_SYS, data);
                        }
                    } else if (event === SerCodeByOn.HEART_BEAT) {
                        // 心跳事件，保持连接
                        console.log('[WebSocket] 收到心跳事件');
                    } else {
                        // 真正的未知事件
                        console.warn('[WebSocket] 收到未知事件:', event);
                        if (this.socketEvent) {
                            this.socketEvent.emit(SerCodeByOn.ERROR, data);
                        }
                    }
                }
            } catch (error) {
                console.error('[WebSocket] 处理消息失败:', error);
                // 处理消息失败时不触发 CLOSE 事件，避免循环调用
            }
        };

        this.socket.onerror = (event) => {
            console.error('[WebSocket] 连接错误:', event);
            // 只在 socket 存在且状态不是关闭状态时才触发错误通知
            if (this.socket && (this.socket.readyState === WebSocket.OPEN || this.socket.readyState === WebSocket.CONNECTING)) {
                notify();
                if (this.socketEvent) {
                    this.socketEvent.emit(SerCodeByOn.CLOSE);
                }
            }
        };

        // 添加 onclose 事件处理
        this.socket.onclose = (event) => {
            console.log('[WebSocket] 连接关闭:', event.code, event.reason);
            // 连接关闭时不触发 CLOSE 事件，避免重复处理
        };
    }

    public sendClose() {
        if (!this.socket) {
            console.log('[WebSocket] socket不存在');
            return;
        }
        if (this.socket.readyState === WebSocket.OPEN) {
            console.log('[WebSocket] 发送关闭事件');
            this.socket.send(JSON.stringify({ event: SerCodeBySend.CLOSE }));
        } else {
            console.log('[WebSocket] 无法发送关闭事件, socket状态:', this.socket.readyState);
            // 直接关闭连接
            this.close();
        }
    }

    public close() {
        if (!this.socket) {
            console.log('[WebSocket] socket不存在');
            return;
        }
        if (this.socket.readyState === WebSocket.CLOSED || this.socket.readyState === WebSocket.CLOSING) {
            console.log('[WebSocket] socket已关闭或正在关闭');
            this.clearEventFunction();
            return;
        }
        console.log('[WebSocket] 主动关闭连接');
        // 清除事件监听器，避免重复触发
        this.socket.onmessage = null;
        this.socket.onerror = null;
        this.socket.onclose = null;
        this.socket.onopen = null;
        // 关闭连接
        this.socket.close();
        // 清除事件订阅
        this.clearEventFunction();
    }

    public clearEventFunction() {
        if (this.socketEvent && this.socketEvent.all) {
            this.socketEvent.all.clear();
        }
    }

    public getSocketStatus() {
        return this.socket.readyState;
    }

    public checkSocketStatusOpen() {
        return this.socket && this.socket.readyState === WebSocket.OPEN;
    }
}
