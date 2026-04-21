export enum SESSION_TYPE  {
    ASR = 'ASR',
    LLM = 'LLM'
}


export enum RUN_TYPE {
    RUNNING = 'RUNNING',
    PAUSE = 'PAUSE',
    STOP =  'STOP',
    RESTART= 'RESTART'
}


// 语音模式会话中的对话类型
export enum ASR_CONVERSATION_TYPE  {
    ASR = 'ASR',
    TTS = 'TTS',
    SYS = 'SYS'
}