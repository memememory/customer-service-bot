
export interface IMData {
    event: SerCodeByOn;
    message?: string;
    data?: any;
}


interface VoiceData {
    id: string,
    text: string,
    final: number,
    ended: number
}

/**
 * @description 发送的服务码
 * @export
 * @enum {number}
 */
export enum SerCodeBySend {
    'TEXT' = 'text',
    /**
     * 结束
     */
    'CLOSE' = 'close',

}

/**
 * @description 接收的服务码
 * @export
 * @enum {number}
 */
export enum SerCodeByOn {
    /**
     * 成功
     */
    'SUCCESS' = 'success',
    /**
     * 建立连接
     */
    'READY' = 'ready',
    /**
     * 结束
     */
    'CLOSE' = 'close',

    /**
     * 错误事件
     */
    'ERROR' = 'error',
    

    /**
     * asr文本事件
     */

    'TEXT_ASR' = 'text_asr',

    /**
     * tts文本事件
     */

    'TEXT_TTS' = 'text_tts',

    /**
     * tts回复准备
     */
    'START_ANSWER' = 'start_answer',
    /**
     * 字节流数据
     */
    'ARRAY_BUFFER' = 'array_buffer',
    /**
     * 系统消息
     */
    'TEXT_SYS' = 'text_sys',

    /**
     * 心跳事件
     */
    'HEART_BEAT' = 'heart_beat'

}

export type SocketEvents = {
    [SerCodeByOn.SUCCESS]: IMData;
    [SerCodeByOn.READY]: { conversation_id: string, conversation_name: string };
    [SerCodeByOn.CLOSE]: {};
    [SerCodeByOn.ERROR]: string;
    [SerCodeByOn.TEXT_ASR]: VoiceData ;
    [SerCodeByOn.TEXT_TTS]: VoiceData ;
    [SerCodeByOn.START_ANSWER]: VoiceData ;
    [SerCodeByOn.ARRAY_BUFFER]: any;
    [SerCodeByOn.TEXT_SYS]: {id: string, text: string}

};
