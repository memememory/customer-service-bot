
export enum ROLE_TYPE  {
    SYS = 'system',
    USER = 'user',
    ASSISTANT = 'assistant'
}

export type LogData = {
    agent_id: string,
    bot_id:string,
    call_id: string,
    role: ROLE_TYPE,
    content: string,
    call_start_time: number,
    conversation_id: string,
    created_time: string,
    feedback:any,
    id: string,
    reasoning_content:string,
    source: string

}
