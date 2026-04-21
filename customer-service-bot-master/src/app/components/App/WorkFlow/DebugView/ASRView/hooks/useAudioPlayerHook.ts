// import { MutableRefObject, Ref, useCallback, useEffect, useRef, useState } from "react";
// import { SocketHub } from "@/utils/socket";
// import { SerCodeByOn } from "@/utils/socket/type";
// import { RUN_TYPE } from "../../type";


// // 播放器相关功能
// export const useAudioPlayerHook = (socketHub:MutableRefObject <SocketHub>)=>{

//     const [runType, setRunType] = useState(RUN_TYPE.STOP)

//     // 音频队列
//     // const [audioQueue, setAudioQueue] = useState<string[]>([]);
//     const audioQueueRef = useRef([])
//     // useEffect(() => {
//     //     audioQueueRef.current = audioQueue;
//     // }, [audioQueue]);
//     // 当前播放的音频索引
//     const currentAudioIndex = useRef(0); 

//     const audioPlayerRef = useRef<HTMLAudioElement>(null); // 音频播放器引用

//     const handleAudioData = useCallback((data)=>{

//         // 当WebSocket接收到消息时
//         const blob = new Blob([data], { type: 'audio/wav' }); // 将接收到的数据转换为音频Blob
//         const url = URL.createObjectURL(blob); // 创建一个可访问的URL
//         audioQueueRef.current = [...audioQueueRef.current,url]

//         console.log('收到audio消息==audio====',  currentAudioIndex.current,audioQueueRef.current);

//         // 如果当前是播放状态 且队列中没有正在播放的音频，则自动播放
//         if (runType === RUN_TYPE.RUNNING && currentAudioIndex.current === 0) {
//             console.log('开始音频播放');
            
//             playNextAudio();
//         }
//     },[runType])
//     // 处理事件
//     const handleAudioSocketEvent = useCallback(()=>{
        
//         socketHub.current.socketEvent.on(SerCodeByOn.ARRAY_BUFFER, (data)=>{
//             handleAudioData(data)
//         })

        
        
//     },[runType])

//     // 停止播放
//     const handleAudioPlayStart = useCallback(() => {
//         if (audioPlayerRef.current) {
//             if (runType === RUN_TYPE.RUNNING) {
//                 audioPlayerRef.current.pause(); // 暂停播放
//             } else {
//                 playNextAudio(); // 开始播放下一个音频
//             }
//         }
//         // 切换播放状态
//         setRunType(RUN_TYPE.RUNNING) 
//     },[socketHub, runType]);


//     // 用于播放器停止播放时触发下一首音频
//     const handleAudioPlayEnded = useCallback(() => {
//         if (currentAudioIndex.current < audioQueueRef.current.length - 1) {
//             currentAudioIndex.current =  currentAudioIndex.current + 1 // 更新当前播放的音频索引
//           playNextAudio(); // 播放下一个音频
//         } else {
//             console.log('==111111,清空音频队列',audioQueueRef.current);
//             currentAudioIndex.current = 0 
//             audioQueueRef.current = []; // 清空队列
//         }
//     },[]);

//     const playNextAudio = useCallback(() => {
//         if (audioQueueRef.current.length > 0) {
//             const nextAudio = audioQueueRef.current[currentAudioIndex.current];
//             if (audioPlayerRef.current) {
//                 audioPlayerRef.current.src = nextAudio; // 设置音频源
//                 audioPlayerRef.current.play(); // 开始播放
//             }
//         }
//     },[]);

//     const handleStop = useCallback(() => {
//         if (audioPlayerRef.current) {
//           audioPlayerRef.current.pause(); // 停止播放
//           audioPlayerRef.current.currentTime = 0; // 重置播放时间
//         }
//         // 切换播放状态
//         setRunType(RUN_TYPE.STOP) 
//         currentAudioIndex.current = 0 ; // 重置当前播放的音频索引
//         audioQueueRef.current = [] // 清空音频队列
//       },[runType]);


//     // useEffect(()=>{
//     //     const handleSocketOnAudio = (data)=>{
//     //         // 当WebSocket接收到消息时
//     //         const blob = new Blob([data], { type: 'audio/mpeg' }); // 将接收到的数据转换为音频Blob
//     //         const url = URL.createObjectURL(blob); // 创建一个可访问的URL
//     //         console.log('收到音频数据', url);
//     //         setAudioQueue((prevQueue) => [...prevQueue, url]); // 将音频加入队列

//     //         // 如果当前是播放状态 且队列中没有正在播放的音频，则自动播放
//     //         if (runType === RUN_TYPE.RUNNING && currentAudioIndex.current === 0) {
//     //             console.log('开始音频播放');
                
//     //             playNextAudio();
//     //         }

//     //     }
//     //     socketHub.current.socketEvent.on(SerCodeByOn.ARRAY_BUFFER, handleSocketOnAudio)

//     //     return ()=>{
//     //         socketHub.current.socketEvent.off(SerCodeByOn.ARRAY_BUFFER, handleSocketOnAudio)
//     //     }
//     // },[socketHub, runType, currentAudioIndex])

//     return {
//         audioPlayerRef,
//         currentAudioIndex,
//         runType, 
//         audioQueueRef,
//         setRunType,
//         handleAudioPlayStart,
//         handleAudioPlayEnded,
//         handleStop,
//         handleAudioSocketEvent
//     }

// }