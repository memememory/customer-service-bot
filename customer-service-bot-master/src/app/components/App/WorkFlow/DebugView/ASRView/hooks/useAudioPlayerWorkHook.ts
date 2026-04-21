import { SocketHub } from "@/utils/socket";
import { SerCodeByOn } from "@/utils/socket/type";
import { MutableRefObject, useCallback, useRef, useState } from "react";
import { RUN_TYPE } from "../../type";

export const useAudioPlayerWorkHook = (socketHub:MutableRefObject <SocketHub>)=>{
    const [runType, setRunType] = useState(RUN_TYPE.STOP)

    const [workletReady, setWorkletReady] = useState(false);
    const workletReadyRef = useRef(false);

    // Web Audio API 相关引用
    const audioContextRef = useRef<AudioContext | null>(null);
    const workletNodeRef = useRef<AudioWorkletNode | null>(null);
    
    // WebSocket 相关引用
    const wsRef = useRef<WebSocket | null>(null);

    // 初始化 AudioWorklet
    const initAudioWorklet = useCallback (async () => {
        if (audioContextRef.current) return;
        
        try {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        audioContextRef.current = new AudioContext({ sampleRate: 16000 });  // 16k解析
        
        // 创建 Blob URL 形式的 Worklet 处理器
        const blob = new Blob([workletProcessorCode], { type: 'application/javascript' });
        const blobUrl = URL.createObjectURL(blob);
        
        // 添加 Worklet 模块
        await audioContextRef.current.audioWorklet.addModule(blobUrl);
        URL.revokeObjectURL(blobUrl);
        
        // 创建 Worklet 节点
        workletNodeRef.current = new AudioWorkletNode(
            audioContextRef.current,
            'audio-stream-processor'
        );

        // 发送配置信息
        workletNodeRef.current.port.postMessage({
            type: 'config',
            sampleRate: 16000, // 明确设置16kHz
            fadeInTime: 0.01,  // 10ms淡入
            fadeOutTime: 0.01  // 10ms淡出
        });
        
        workletNodeRef.current.connect(audioContextRef.current.destination);
        
            workletReadyRef.current = true
        } catch (err) {
        console.error('初始化 AudioWorklet 失败:', err);
            workletReadyRef.current = false

        }
    }, []);
    // 需要淡出时调用
    const fadeOutAudio = useCallback(() => {
        workletNodeRef.current?.port.postMessage({ type: 'fadeOut' });
    }, []);


    // 处理16-bit PCM数据
    const process16BitPCM = useCallback(async (blob: Blob): Promise<Float32Array> => {
        try {
             // 1. 将Blob转换为ArrayBuffer
            const arrayBuffer = await blob.arrayBuffer();
            
            // 2. 将ArrayBuffer转为16-bit PCM视图
            const pcmData = new Int16Array(arrayBuffer);

            // 3. 创建Float32Array用于Web Audio API
            const float32Data = new Float32Array(pcmData.length);
            
            // 4. 16-bit PCM转Float32（-1.0到1.0范围）
            for (let i = 0; i < pcmData.length; i++) {
            // 16-bit有符号整数范围：-32768到32767
            float32Data[i] = Math.max(-1, Math.min(1, pcmData[i] / 32768.0));
            }
            return float32Data;

        } catch (error) {
            console.error('Blob数据处理失败:', error);
            return new Float32Array(0); // 返回空数组避免播放中断
        }

    }, []);

    const handleAudioData = useCallback(async (messageEvent:MessageEvent)=>{

        let data = messageEvent.data
        // 处理WebSocket消息
        if (runType !== RUN_TYPE.RUNNING || !workletNodeRef.current) return;
    
        try {
          // 处理二进制PCM数据

          const float32Data = await process16BitPCM(data);
          
          // 发送到AudioWorklet
          workletNodeRef.current.port.postMessage({
            type: 'audioData',
            payload: float32Data
          });
        } catch (err) {
          console.error('处理音频数据失败:', err);
        }
    },[runType])

    // 处理事件
    const handleAudioSocketEvent = useCallback(()=>{
        
        socketHub.current.socketEvent.on(SerCodeByOn.ARRAY_BUFFER, (messageEvent)=>{
            handleAudioData(messageEvent)
        })

        
        
    },[runType])

    // 开始播放
    const handleAudioPlayStart = useCallback(async () => {
        if (runType === RUN_TYPE.RUNNING) return

        // 初始化音频上下文
        if (!audioContextRef.current) {
            await initAudioWorklet();
        }
        if (!workletReadyRef.current) {
            throw new Error('AudioWorklet 未准备好');
        }

        // 恢复音频上下文
        if (audioContextRef.current.state === 'suspended') {
            await audioContextRef.current.resume();
        }
      
        // 切换播放状态
        setRunType(RUN_TYPE.RUNNING) 
    },[runType, workletReady]);


    // 停止播放
    const handleAudioPlayEnded = useCallback(() => {
        if (runType !== RUN_TYPE.RUNNING) return;
        
        // 清空音频队列
        if (workletNodeRef.current) {
            fadeOutAudio();
            setTimeout(() => {
                // 淡出完成后真正停止
                workletNodeRef.current.port.postMessage({ type: 'clearQueue' });
            }, 100);// 略长于淡出时间
        }
        setRunType(RUN_TYPE.STOP)
    }, [runType]);


    return {
        runType, 
        setRunType,
        handleAudioSocketEvent,
        handleAudioPlayStart,
        handleAudioPlayEnded
    }

}

//  worklet处理代码
const workletProcessorCode = `
class AudioStreamProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.audioQueue = [];
    this.currentAudio = null;
    this.playhead = 0;
    this.sampleRate = 16000; // 默认采样率16k，实际会从主线程传入
    this.fadeInSamples = this.sampleRate * 0.01; // 10ms淡入
    this.fadeOutSamples = this.sampleRate * 0.01; // 10ms淡出
    this.currentFadeIn = 0;
    this.currentFadeOut = 0;
    this.isFadingOut = false;


    this.port.onmessage = (e) => {
      switch (e.data.type) {
        case 'audioData':
          // 接收到的已经是Float32Array格式
          this.audioQueue.push(e.data.payload);
          break;
        case 'config':
            this.sampleRate = e.data.sampleRate || this.sampleRate;
            this.fadeInSamples = this.sampleRate * (e.data.fadeInTime || 0.01);
            this.fadeOutSamples = this.sampleRate * (e.data.fadeOutTime || 0.01);
            break;
        case 'fadeOut':
          this.isFadingOut = true;
          this.currentFadeOut = 0;
          break;
        case 'clearQueue':
          this.audioQueue = [];
          this.currentAudio = null;
          this.playhead = 0;
          break;
      }
    };
  }

  applyFade(buffer, startIdx, endIdx, fadeType) {
    const fadeLength = endIdx - startIdx;
    for (let i = 0; i < fadeLength; i++) {
      const gain = fadeType === 'in' 
        ? i / fadeLength  // 淡入：从0到1
        : 1 - (i / fadeLength); // 淡出：从1到0
      buffer[startIdx + i] *= gain;
    }
  }

  process(inputs, outputs) {
    const output = outputs[0][0];
    const fadeLength = 100; 

    // 获取新音频块（如果需要）
    if (!this.currentAudio && this.audioQueue.length > 0) {
      this.currentAudio = this.audioQueue.shift();
      this.playhead = 0;
      this.currentFadeIn = 0;
    }

    if (this.currentAudio) {
        const remaining = this.currentAudio.length - this.playhead;
        const toCopy = Math.min(remaining, output.length);
    
        if (toCopy > 0) {
        // 复制数据到输出缓冲区
        output.set(
          this.currentAudio.subarray(this.playhead, this.playhead + toCopy)
        );
        
        // 应用淡入效果（如果是音频块开头）
        if (this.playhead === 0 && this.fadeInSamples > 0) {
          const fadeEnd = Math.min(this.fadeInSamples, toCopy);
          this.applyFade(output, 0, fadeEnd, 'in');
          this.currentFadeIn = fadeEnd;
        }
        
        // 应用淡出效果（如果是音频块结尾或收到淡出指令）
        if ((this.isFadingOut || remaining <= toCopy) && this.fadeOutSamples > 0) {
          const fadeStart = Math.max(0, toCopy - this.fadeOutSamples);
          this.applyFade(output, fadeStart, toCopy, 'out');
          this.currentFadeOut = toCopy - fadeStart;
        }
        
        this.playhead += toCopy;
      }
      
      // 检查音频块是否结束
      if (this.playhead >= this.currentAudio.length) {
        this.currentAudio = null;
        this.playhead = 0;
        this.isFadingOut = false;
      }
      
      // 填充剩余缓冲区（如果需要）
      if (toCopy < output.length) {
        output.fill(0, toCopy);
      }

    } else {
      output.fill(0);
    }
    
    return true;
  }
}

registerProcessor('audio-stream-processor', AudioStreamProcessor);
`