import { AxiosHeaders } from 'axios';
import { Message } from '@arco-design/web-react';
import { removeAccessToken, createCommonHeaders } from '@/common/auth';
import { API_PREFIX, PUBLIC_API_PREFIX } from '@/config';
import type { MessageEnd, MessageReplace, ThoughtItem } from '@/app/components/Chat/ChatBox/type';

const ContentType = {
    json: 'application/json',
    stream: 'text/event-stream',
    audio: 'audio/mpeg',
    form: 'application/x-www-form-urlencoded; charset=UTF-8',
    download: 'application/octet-stream', // for download
    upload: 'multipart/form-data', // for upload
};

const baseOptions = {
    method: 'GET',
    mode: 'cors',
    credentials: 'include', // always send cookies、HTTP Basic authentication.
    headers: new AxiosHeaders({
        'Content-Type': ContentType.json,
    }),
    redirect: 'follow',
};

function unicodeToChar(text: string) {
    if (!text) return '';

    return text.replace(/\\u[0-9a-f]{4}/g, (_match, p1) => {
        return String.fromCharCode(parseInt(p1, 16));
    });
}

function requiredWebSSOLogin() {
    globalThis.location.href = `/login?redirect_url=${globalThis.location.pathname}`;
}

export type IOnDataMoreInfo = {
    conversationId?: string;
    taskId?: string;
    messageId: string;
    errorMessage?: string;
    errorCode?: string;
    reasoning_content?: string;
};

export type IOnData = (message: string, isFirstMessage: boolean, moreInfo: IOnDataMoreInfo) => void;
export type IOnThought = (though: ThoughtItem) => void;
// export type IOnFile = (file: VisionFile) => void;
export type IOnMessageEnd = (messageEnd: MessageEnd) => void;
export type IOnMessageReplace = (messageReplace: MessageReplace) => void;
// export type IOnAnnotationReply = (messageReplace: AnnotationReply) => void;
export type IOnCompleted = (hasError?: boolean, errorMessage?: string) => void;
export type IOnError = (msg: string, code?: string) => void;

type FetchOptionType = Omit<RequestInit, 'body'> & {
    params?: Record<string, any>;
    body?: BodyInit | Record<string, any> | null;
};

export type IOtherOptions = {
    isPublicAPI?: boolean;
    bodyStringify?: boolean;
    needAllResponseContent?: boolean;
    deleteContentType?: boolean;
    silent?: boolean;
    onData?: IOnData; // for stream
    onThought?: IOnThought;
    // onFile?: IOnFile
    onMessageEnd?: IOnMessageEnd;
    onMessageReplace?: IOnMessageReplace;
    onError?: IOnError;
    onCompleted?: IOnCompleted; // for stream
    getAbortController?: (abortController: AbortController) => void;

    // onWorkflowStarted?: IOnWorkflowStarted
    // onWorkflowFinished?: IOnWorkflowFinished
    // onNodeStarted?: IOnNodeStarted
    // onNodeFinished?: IOnNodeFinished
    // onIterationStart?: IOnIterationStarted
    // onIterationNext?: IOnIterationNext
    // onIterationFinish?: IOnIterationFinished
    // onParallelBranchStarted?: IOnParallelBranchStarted
    // onParallelBranchFinished?: IOnParallelBranchFinished
    // onTextChunk?: IOnTextChunk
    // onTTSChunk?: IOnTTSChunk
    // onTTSEnd?: IOnTTSEnd
    // onTextReplace?: IOnTextReplace
};

const handleStream = (
    response: Response,
    onData: IOnData,
    onCompleted?: IOnCompleted,
    onThought?: IOnThought,
    onMessageEnd?: IOnMessageEnd,
    onMessageReplace?: IOnMessageReplace
    // onFile?: IOnFile,
    // onWorkflowStarted?: IOnWorkflowStarted,
    // onWorkflowFinished?: IOnWorkflowFinished,
    // onNodeStarted?: IOnNodeStarted,
    // onNodeFinished?: IOnNodeFinished,
    // onIterationStart?: IOnIterationStarted,
    // onIterationNext?: IOnIterationNext,
    // onIterationFinish?: IOnIterationFinished,
    // onParallelBranchStarted?: IOnParallelBranchStarted,
    // onParallelBranchFinished?: IOnParallelBranchFinished,
    // onTextChunk?: IOnTextChunk,
    // onTTSChunk?: IOnTTSChunk,
    // onTTSEnd?: IOnTTSEnd,
    // onTextReplace?: IOnTextReplace
) => {
    if (!response.ok) throw new Error('Network response was not ok');

    const reader = response.body?.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    let bufferObj: Record<string, any>;
    let isFirstMessage = true;
    function read() {
        let hasError = false;
        reader?.read().then((result: any) => {
            if (result.done) {
                onCompleted && onCompleted();
                return;
            }
            buffer += decoder.decode(result.value, { stream: true });
            const lines = buffer.split('\n');
            try {
                lines.forEach((message) => {
                    if (message.startsWith('data: ')) {
                        // check if it starts with data:
                        try {
                            bufferObj = JSON.parse(message.substring(6)) as Record<string, any>; // remove data: and parse as json
                        } catch (e) {
                            // mute handle message cut off
                            onData('', isFirstMessage, {
                                conversationId: bufferObj?.conversation_id,
                                messageId: bufferObj?.message_id,
                                reasoning_content: bufferObj?.reasoning_content,
                            });
                            return;
                        }
                        if (bufferObj.status === 400 || !bufferObj.event) {
                            onData('', false, {
                                conversationId: undefined,
                                messageId: '',
                                reasoning_content: bufferObj?.reasoning_content,
                                errorMessage: bufferObj?.message,
                                errorCode: bufferObj?.code,
                            });
                            hasError = true;
                            onCompleted?.(true, bufferObj?.message);
                            return;
                        }
                        if (bufferObj.event === 'message' || bufferObj.event === 'agent_message') {
                            // can not use format here. Because message is splitted.
                            onData(unicodeToChar(bufferObj.answer), isFirstMessage, {
                                conversationId: bufferObj.conversation_id,
                                taskId: bufferObj.task_id,
                                messageId: bufferObj.message_id,
                                reasoning_content: unicodeToChar(bufferObj?.reasoning_content),
                            });
                            isFirstMessage = false;
                        } else if (bufferObj.event === 'agent_thought') {
                            onThought?.(bufferObj as ThoughtItem);
                        } else if (bufferObj.event === 'message_end') {
                            onMessageEnd?.(bufferObj as MessageEnd);
                        } else if (bufferObj.event === 'message_replace') {
                            onMessageReplace?.(bufferObj as MessageReplace);
                        } else if (bufferObj.event === 'message_file') {
                            // onFile?.(bufferObj as VisionFile);
                        } else if (bufferObj.event === 'workflow_started') {
                            // onWorkflowStarted?.(bufferObj as WorkflowStartedResponse);
                        } else if (bufferObj.event === 'workflow_finished') {
                            // onWorkflowFinished?.(bufferObj as WorkflowFinishedResponse);
                        } else if (bufferObj.event === 'node_started') {
                            // onNodeStarted?.(bufferObj as NodeStartedResponse);
                        } else if (bufferObj.event === 'node_finished') {
                            // onNodeFinished?.(bufferObj as NodeFinishedResponse);
                        } else if (bufferObj.event === 'iteration_started') {
                            // onIterationStart?.(bufferObj as IterationStartedResponse);
                        } else if (bufferObj.event === 'iteration_next') {
                            // onIterationNext?.(bufferObj as IterationNextResponse);
                        } else if (bufferObj.event === 'iteration_completed') {
                            // onIterationFinish?.(bufferObj as IterationFinishedResponse);
                        } else if (bufferObj.event === 'parallel_branch_started') {
                            // onParallelBranchStarted?.(bufferObj as ParallelBranchStartedResponse);
                        } else if (bufferObj.event === 'parallel_branch_finished') {
                            // onParallelBranchFinished?.(bufferObj as ParallelBranchFinishedResponse);
                        } else if (bufferObj.event === 'text_chunk') {
                            // onTextChunk?.(bufferObj as TextChunkResponse);
                        } else if (bufferObj.event === 'text_replace') {
                            // onTextReplace?.(bufferObj as TextReplaceResponse);
                        } else if (bufferObj.event === 'tts_message') {
                            // onTTSChunk?.(bufferObj.message_id, bufferObj.audio, bufferObj.audio_type);
                        } else if (bufferObj.event === 'tts_message_end') {
                            // onTTSEnd?.(bufferObj.message_id, bufferObj.audio);
                        }
                    }
                });
                buffer = lines[lines.length - 1];
            } catch (e) {
                onData('', false, {
                    conversationId: undefined,
                    messageId: '',
                    errorMessage: `${e}`,
                });
                hasError = true;
                onCompleted?.(true, e as string);
                return;
            }
            if (!hasError) read();
        });
    }
    read();
};

const buildRequestOptions = (fetchOptions: FetchOptionType, abortController: AbortController): RequestInit => {
    // 基础配置合并
    const options = {
        ...baseOptions,
        method: 'POST',
        signal: abortController.signal,
        ...fetchOptions,
    };

    // 处理请求头
    try {
        const headers = options.headers instanceof AxiosHeaders ? options.headers : new AxiosHeaders(options.headers as Record<string, string>);

        // 合并通用请求头
        const commonHeaders = createCommonHeaders();
        Object.entries(commonHeaders).forEach(([key, value]) => {
            headers.set(key, value);
        });

        // 确保设置 Content-Type
        if (!headers.get('Content-Type')) {
            headers.set('Content-Type', ContentType.json);
        }

        options.headers = headers;
    } catch (error) {
        throw new Error(`[fetch - handle headers] - err: ${error instanceof Error ? error.message : String(error)}`);
    }

    // 处理请求体
    if (options.body) {
        try {
            options.body = JSON.stringify(options.body);
        } catch (error) {
            throw new Error(`[fetch - handle body] - err: ${error instanceof Error ? error.message : String(error)}`);
        }
    }

    return options as RequestInit;
};

const buildUrl = (url: string, isPublicAPI: boolean): string => {
    const urlPrefix = isPublicAPI ? PUBLIC_API_PREFIX : API_PREFIX;
    return `${urlPrefix}${url.startsWith('/') ? url : `/${url}`}`;
};

export const ssePost = (
    url: string,
    fetchOptions: FetchOptionType,
    {
        isPublicAPI = false,
        onData,
        onCompleted,
        onThought,
        onMessageEnd,
        onMessageReplace,
        // onFile,
        // onWorkflowStarted,
        // onWorkflowFinished,
        // onNodeStarted,
        // onNodeFinished,
        // onIterationStart,
        // onIterationNext,
        // onIterationFinish,
        // onParallelBranchStarted,
        // onParallelBranchFinished,
        // onTextChunk,
        // onTTSChunk,
        // onTTSEnd,
        // onTextReplace,
        onError,
        getAbortController,
    }: IOtherOptions
) => {
    const abortController = new AbortController();
    const options = buildRequestOptions(fetchOptions, abortController);

    getAbortController?.(abortController);

    const urlWithPrefix = buildUrl(url, isPublicAPI);

    globalThis
        .fetch(urlWithPrefix, options as RequestInit)
        .then((res) => {
            if (!/^(2|3)\d{2}$/.test(String(res.status))) {
                res.json().then((data: any) => {
                    if (isPublicAPI) {
                        if (data.code === 'web_sso_auth_required') requiredWebSSOLogin();

                        if (data.code === 'unauthorized') {
                            removeAccessToken();
                            globalThis.location.reload();
                        }
                        if (res.status === 401) return;
                    }
                    Message.error(data.message || 'Server Error');
                });
                onError?.('Server Error');
                return;
            }
            const contentType = res.headers.get('Content-Type');
            if (contentType && contentType.includes(ContentType.stream)) {
                return handleStream(
                    res,
                    (str: string, isFirstMessage: boolean, moreInfo: IOnDataMoreInfo) => {
                        if (moreInfo.errorMessage) {
                            onError?.(moreInfo.errorMessage, moreInfo.errorCode);
                            // TypeError: Cannot assign to read only property ... will happen in page leave, so it should be ignored.
                            if (
                                moreInfo.errorMessage !== 'AbortError: The user aborted a request.' &&
                                !moreInfo.errorMessage?.includes('TypeError: Cannot assign to read only property')
                            ) {
                                Message.error(moreInfo.errorMessage);
                            } else {
                                Message.error('The network is busy.');
                            }

                            return;
                        }
                        onData?.(str, isFirstMessage, moreInfo);
                    },
                    onCompleted,
                    onThought,
                    onMessageEnd,
                    onMessageReplace
                    // onFile,
                    // onWorkflowStarted,
                    // onWorkflowFinished,
                    // onNodeStarted,
                    // onNodeFinished,
                    // onIterationStart,
                    // onIterationNext,
                    // onIterationFinish,
                    // onParallelBranchStarted,
                    // onParallelBranchFinished,
                    // onTextChunk,
                    // onTTSChunk,
                    // onTTSEnd,
                    // onTextReplace
                );
            } else {
                if (!res.ok) throw new Error('Network response was not ok');

                const reader = res.body?.getReader();
                const decoder = new TextDecoder('utf-8');
                let buffer = '';
                let bufferObj: Record<string, any>;
                let isFirstMessage = true;
                function read() {
                    let hasError = false;
                    reader?.read().then((result: any) => {
                        if (result.done) {
                            onCompleted && onCompleted();
                            return;
                        }
                        buffer += decoder.decode(result.value, { stream: true });
                        const lines = buffer.split('\n');
                        try {
                            lines.forEach((message) => {
                                if (message.startsWith('data: ')) {
                                    // check if it starts with data:
                                    try {
                                        bufferObj = JSON.parse(message.substring(6)) as Record<string, any>; // remove data: and parse as json
                                    } catch (e) {
                                        return;
                                    }
                                    if (bufferObj.status === 400 || !bufferObj.event) {
                                        return;
                                    }
                                    if (bufferObj.event === 'message' || bufferObj.event === 'human_agent') {
                                        onData?.('human_agent', isFirstMessage, {
                                            conversationId: undefined,
                                            taskId: '',
                                            messageId: '',
                                            reasoning_content: '',
                                        });

                                        onCompleted?.(true, 'human_agent');
                                    } else if (bufferObj.event === 'message_end') {
                                        onMessageEnd?.(bufferObj as MessageEnd);
                                    }
                                }
                            });
                            buffer = lines[lines.length - 1];
                        } catch (e) {
                            onData('', false, {
                                conversationId: undefined,
                                messageId: '',
                                errorMessage: `${e}`,
                            });
                            hasError = true;
                            onCompleted?.(true, e as string);
                            return;
                        }
                        if (!hasError) read();
                    });
                }
                read();
            }
        })
        .catch((e) => {
            if (
                e.toString() !== 'AbortError: The user aborted a request.' &&
                !e.toString().errorMessage?.includes('TypeError: Cannot assign to read only property')
            ) {
                Message.error(`Server busy: ${e}`);
            } else {
                Message.error('The network is busy.');
            }
            onError?.(e);
        });
};
