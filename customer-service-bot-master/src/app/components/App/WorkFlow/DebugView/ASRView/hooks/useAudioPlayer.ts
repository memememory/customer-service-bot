/**
 * 新方法
 */
import { useEffect, useRef, useCallback, useState, MutableRefObject } from 'react';
import { RUN_TYPE } from '../../type';
import { SerCodeByOn } from '@/utils/socket/type';
import { SocketHub } from '@/utils/socket';

interface PCMPlayerOptions {
    encoding?: '8bitInt' | '16bitInt' | '32bitInt' | '32bitFloat';
    channels?: number;
    sampleRate?: number;
    flushingTime?: number;
    fadeOutDuration?: number; // 新增淡出持续时间配置(ms)
}

interface PCMPlayerState {
    option: Required<PCMPlayerOptions>;
    samples: Float32Array;
    audioCtx: AudioContext | null;
    gainNode: GainNode | null;
    startTime: number;
    interval: NodeJS.Timeout | null;
    maxValue: number;
    typedArray: TypedArrayConstructor;
    isPlaying: boolean; // 新增播放状态标识
}

type TypedArrayConstructor = Int8ArrayConstructor | Int16ArrayConstructor | Int32ArrayConstructor | Float32ArrayConstructor;

export const useAudioPlayer = (options: PCMPlayerOptions = {}, socketHub: MutableRefObject<SocketHub>) => {
    const [runType, setRunType] = useState(RUN_TYPE.STOP)

    const stateRef = useRef<PCMPlayerState>({
        option: {
            encoding: '16bitInt',
            channels: 1,
            sampleRate: 16000,
            flushingTime: 200,  // 刷新音频缓冲区时间,即每隔多长时间将累积的音频数据发送到音频设备进行播放
            fadeOutDuration: 50, // 默认淡出时间50ms
            ...options
        },
        samples: new Float32Array(),
        audioCtx: null,
        gainNode: null,
        startTime: 0,
        interval: null,
        maxValue: 0,
        typedArray: Int16Array,
        isPlaying: false
    });

    // 获取最大值的纯函数
    const getMaxValue = useCallback((encoding: string): number => {
        const encodings = {
            '8bitInt': 128,
            '16bitInt': 32768,
            '32bitInt': 2147483648,
            '32bitFloat': 1
        };
        return encodings[encoding as keyof typeof encodings] || encodings['16bitInt'];
    }, []);

    // 获取类型数组构造函数的纯函数
    const getTypedArray = useCallback((encoding: string): TypedArrayConstructor => {
        const typedArrays = {
            '8bitInt': Int8Array,
            '16bitInt': Int16Array,
            '32bitInt': Int32Array,
            '32bitFloat': Float32Array
        };
        return typedArrays[encoding as keyof typeof typedArrays] || typedArrays['16bitInt'];
    }, []);

    // 检查是否为类型化数组
    const isTypedArray = useCallback((data: any): data is ArrayBufferView => {
        return data?.byteLength && data?.buffer && data.buffer.constructor === ArrayBuffer;
    }, []);

    // 格式化PCM数据
    const getFormatedValue = useCallback((state: PCMPlayerState, data: ArrayBufferView): Float32Array => {
        const typedData = new state.typedArray(data.buffer as ArrayBuffer);
        const float32 = new Float32Array(typedData.length);

        for (let i = 0; i < typedData.length; i++) {
            float32[i] = typedData[i] / state.maxValue;
        }
        return float32;
    }, []);

    /**
     * 初始化音频上下文
     * 新增方法：显式初始化音频上下文
     */
    const handleAudioPlayStart = useCallback(() => {
        console.log('[useAudioPlayer] handleAudioPlayStart被调用, 当前runType:', runType);
        if (runType === RUN_TYPE.RUNNING) {
            console.warn('[useAudioPlayer] handleAudioPlayStart - runType已经是RUNNING,跳过初始化');
            return;
        }

        const state = stateRef.current;
        if (state.audioCtx) {
            console.warn('[useAudioPlayer] handleAudioPlayStart - audioCtx已存在,避免重复初始化');
            return; // 避免重复初始化
        }

        console.log('[useAudioPlayer] 开始初始化AudioContext');
        state.maxValue = getMaxValue(state.option.encoding);
        state.typedArray = getTypedArray(state.option.encoding);

        // 创建音频上下文，设置为允许在后台播放
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        state.audioCtx = new AudioContext({
            // 允许在音频上下文处于非活动状态时继续播放
            latencyHint: 'interactive',
            sampleRate: state.option.sampleRate
        });
        
        // 确保音频上下文不会抢占麦克风资源
        state.gainNode = state.audioCtx.createGain();
        state.gainNode.gain.value = 1;
        state.gainNode.connect(state.audioCtx.destination);
        state.startTime = state.audioCtx.currentTime;
        state.isPlaying = true;

        console.log('[useAudioPlayer] AudioContext初始化完成, sampleRate:', state.option.sampleRate);

        // 启动定时刷新
        if (state.interval) {
            clearInterval(state.interval);
        }
        state.interval = setInterval(flush, state.option.flushingTime);
        console.log('[useAudioPlayer] 启动定时器,间隔:', state.option.flushingTime, 'ms');
    }, [getMaxValue, getTypedArray]);

    /**
     * 停止播放并淡出音频
     * 新增方法：优雅停止播放
     */
    const handleAudioPlayEnded = useCallback(() => {
        const state = stateRef.current;
        if (!state.audioCtx || !state.isPlaying) return;

        state.isPlaying = false;

        // 清除定时器
        if (state.interval) {
            clearInterval(state.interval);
            state.interval = null;
        }

        // 如果有剩余数据，先播放完
        if (state.samples.length > 0) {
            flush();
        }

        // 淡出效果
        if (state.gainNode) {
            const fadeOutTime = state.option.fadeOutDuration / 1000; // 转换为秒
            state.gainNode.gain.setValueAtTime(state.gainNode.gain.value, state.audioCtx.currentTime);
            state.gainNode.gain.linearRampToValueAtTime(0, state.audioCtx.currentTime + fadeOutTime);
        }

        // 延迟关闭音频上下文，确保淡出效果完成
        setTimeout(() => {
            if (state.audioCtx) {
                state.audioCtx.close().catch(e => console.error('AudioContext关闭失败:', e));
                state.audioCtx = null;
                state.gainNode = null;
            }
            state.samples = new Float32Array();
        }, state.option.fadeOutDuration);
    }, []);

    // 刷新音频缓冲区
    const flush = useCallback(() => {
        // 获取当前状态引用
        const state = stateRef.current;
        // 检查播放状态和样本数据
        if (!state.isPlaying || !state.samples.length || !state.audioCtx) return;

        // 创建音频缓冲区源节点
        const bufferSource = state.audioCtx.createBufferSource();
        // 计算每个声道的样本数
        const length = state.samples.length / state.option.channels;
        // 创建指定参数的音频缓冲区
        const audioBuffer = state.audioCtx.createBuffer(
            state.option.channels,
            length,
            state.option.sampleRate
        );

        // 多声道数据处理
        for (let channel = 0; channel < state.option.channels; channel++) {
            // 获取当前声道的写入视图
            const audioData = audioBuffer.getChannelData(channel);
            let offset = channel; // 源数据偏移量（交错存储）
            let decrement = 50; // 淡出计数器
            // 填充音频数据（含淡入淡出处理）
            for (let i = 0; i < length; i++) {
                audioData[i] = state.samples[offset];
                // 淡入处理（前50个样本）
                if (i < 50) {
                    audioData[i] = (audioData[i] * i) / 50;
                }
                // 淡出处理（后50个样本）
                if (i >= (length - 51)) {
                    audioData[i] = (audioData[i] * decrement--) / 50;
                }
                // 移动到下一个交错样本
                offset += state.option.channels;
            }
        }

        // 在 flush 中增加动态时间修正
        // 如果 flush 执行间隔不稳定（如定时器延迟），可能导致 startTime 远落后于 currentTime，造成音频播放不连续。
        const currentTime = state.audioCtx.currentTime;
        if (state.startTime < currentTime) {
            // 如果落后超过 100ms，直接跳到当前时间
            // state.startTime = Math.max(state.startTime, currentTime - 0.1);
            state.startTime = currentTime
        }
        // 连接节点并启动播放
        bufferSource.buffer = audioBuffer;
        bufferSource.connect(state.gainNode!);
        bufferSource.start(state.startTime);
        // 更新下一次播放时间戳
        state.startTime += audioBuffer.duration;
        // 关键： 清空当前样本缓冲区。   相当于flush构造完播放的音频后， 需要清空样本缓冲区去重新接受音频。 
        // 历史问题： flushingTime之前设置为1s，导致一开始延迟了1s才播放。因为什么时候flushingTime代表什么时候开始播放。
        state.samples = new Float32Array();
    }, []);

    // 输入PCM数据
    const feed = useCallback((data: ArrayBufferView) => {
        console.log('[useAudioPlayer] feed被调用, data大小:', data.byteLength);
        const state = stateRef.current;
        if (!isTypedArray(data)) {
            console.warn('[useAudioPlayer] feed - data不是TypedArray');
            return;
        }

        // 如果未初始化，自动初始化
        if (!state.audioCtx) {
            console.log('[useAudioPlayer] feed - audioCtx未初始化,调用handleAudioPlayStart');
            handleAudioPlayStart();
        }

        // 将输入的二进制PCM数据转换为标准化Float32格式
        const formattedData = getFormatedValue(state, data);
        console.log('[useAudioPlayer] feed - 转换后的Float32Array长度:', formattedData.length);
        // 创建新的临时缓冲区（当前样本 + 新数据）
        const tmp = new Float32Array(state.samples.length + formattedData.length);

        // 将现有样本复制到临时缓冲区起始位置
        tmp.set(state.samples, 0);
        // 将新数据追加到临时缓冲区末尾
        tmp.set(formattedData, state.samples.length);
        // 关键： 更新状态中的样本引用  相当于samples拼接了最新数据
        state.samples = tmp;
        console.log('[useAudioPlayer] feed - 更新后的samples长度:', state.samples.length);
    }, [getFormatedValue, isTypedArray, handleAudioPlayStart]);

    // 设置音量
    const volume = useCallback((vol: number) => {
        const state = stateRef.current;
        if (state.gainNode) {
            state.gainNode.gain.value = vol;
        }
    }, []);

    // 销毁播放器
    const destroy = useCallback(() => {
        handleAudioPlayEnded(); // 先执行停止操作
    }, [handleAudioPlayEnded]);

    useEffect(() => {
        return () => {
            destroy(); // 组件卸载时销毁
        };
    }, [destroy]);

    // 处理音频数据
    const handleAudioData = useCallback(async (messageEvent: MessageEvent) => {

        // 处理WebSocket消息
        console.log('[useAudioPlayer] handleAudioData - runType:', runType);
        if (runType !== RUN_TYPE.RUNNING) {
            console.warn('[useAudioPlayer] runType不是RUNNING,忽略音频数据, 当前runType:', runType);
            return;
        }

        try {
            // 1. 将Blob转换为ArrayBuffer
            const arrayBuffer = await messageEvent.data.arrayBuffer();
            console.log('[useAudioPlayer] 音频数据转换成功, arrayBuffer大小:', arrayBuffer.byteLength, 'bytes');
            // 处理二进制PCM数据
            let data = new Uint8Array(arrayBuffer);
            console.log('[useAudioPlayer] 调用feed播放音频, Uint8Array长度:', data.length);
            feed(data);
        } catch (err) {
            console.error('[useAudioPlayer] 处理音频数据失败:', err);
        }
    }, [runType, feed])

    // 处理事件
    const handleAudioSocketEvent = useCallback(() => {
        console.log('[useAudioPlayer] 注册ARRAY_BUFFER事件监听器, 当前runType:', runType);

        socketHub.current.socketEvent.on(SerCodeByOn.ARRAY_BUFFER, (messageEvent) => {
            console.log('[useAudioPlayer] 收到ARRAY_BUFFER事件, messageEvent:', messageEvent);
            handleAudioData(messageEvent)
        })


    }, [runType, handleAudioData])


    return {
        runType,
        setRunType,
        feed,
        volume,
        destroy,
        handleAudioSocketEvent,
        handleAudioPlayStart, // 暴露新方法
        handleAudioPlayEnded    // 暴露新方法
    };
};


