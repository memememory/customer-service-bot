import { useCallback, useEffect, useMemo, useRef, useState } from "react"

export const useAudioPlayerHook = (props?:any)=>{

    const audioPlayerRef = useRef (null)
    // 当前播放时间
    const [currentTime, setCurrentTime] = useState(0)
    // 是否正在播放
    const [isPlaying, setIsPlaying] = useState(false)
    // 音频播放总时长(秒)
    const [audioDuration, setAudioDuration] = useState(0)
    // 是否恢复继续播放
    const needResumePlay = useRef(false)
    // 播放进度
    const [progressValue, setProgressValue] = useState(0)
    // 播放器播放地址
    const [audioUrl, setAudioUrl] = useState('')
    // 播放器按钮状态
    const [loadingAudio, setLoadingAudio] = useState(false)


    


    // 音频暂停播放
    const audioPause = useCallback(()=>{
        if(isPlaying){
            setIsPlaying(false)
            audioPlayerRef.current.pause();
        } 
    },[isPlaying])

    // 音频播放开始
    const audioPlay = useCallback(()=>{
        // setIsPlaying(true)
        // audio可增加disabled属性禁用播放调用
        const disabled = audioPlayerRef.current.getAttribute('disabled') === 'true'
        if(!isPlaying && !disabled){
            setIsPlaying(true)
            audioPlayerRef.current.play();
        }
    },[isPlaying])

    // 清空播放器
    const clearAudio = useCallback(() => {
        // 清空音频 URL 和播放器的 src
        try {
            setAudioUrl('')
            if (audioPlayerRef.current) {
                // 暂停当前音频
                audioPlayerRef.current.pause();
                // 重置播放位置
                audioPlayerRef.current.currentTime = 0;
            }
            // 重置播放状态和时间
            setIsPlaying(false)
            setCurrentTime(0)
            setAudioDuration(0)
            setProgressValue(0)
        } catch (error) {
            console.log('clearaudio error--',error);
            
        }
        
    },[isPlaying,audioDuration,progressValue]);



    // 进度条onchange方法
    const progressChange = useCallback((val) => {
        setProgressValue(val)
        if(isPlaying) needResumePlay.current = true
        audioPause()
    },[progressValue,isPlaying, needResumePlay]) 


    // 根据播放进度处理更新播放时间currentTime
    const changeAudioPlayerProgress = useCallback(({type='currentTimeValue', value}) => {
        let result = 0
        if(type==='currentTimeValue'){
            result = value
        }else if(type==='progressValue'){
            result = value / 100 * audioDuration
        }
        setCurrentTime(result)
        audioPlayerRef.current.currentTime = result;
        return result

    },[currentTime, audioDuration]) ;


    // 拖动播放器进度条的结果处理方法
    const progressAfterChange = useCallback((val) => {
        
        let tempCurrentTime = changeAudioPlayerProgress({
            type: 'progressValue',
            value: val
        })
        if(needResumePlay.current) {
            needResumePlay.current = false
            audioPlayerRef.current.play().then(()=>{
                setIsPlaying(true)
            });
        }
        return tempCurrentTime


    },[progressValue,needResumePlay, currentTime, audioDuration]) 



    // 音频播放器和播放按钮相关---------
    const canFastForward = useMemo(()=>currentTime + 5 <= audioDuration,[currentTime, audioDuration])
    const canRewind = useMemo(() => currentTime >= 5,[currentTime])
    // 音频组件事件处理--------
    // 语音数据缓存
    const [audioDataDict, setAudioDataDict] = useState({})
    const onPlay = useCallback(()=>{
        setIsPlaying(true)
    },[isPlaying])
    const onPause = useCallback(()=>{
        setIsPlaying(false)
    },[isPlaying])
    const onEnded = useCallback(()=>{
        setIsPlaying(false)
        setCurrentTime(0)
    },[isPlaying,currentTime])


     // 后退功能
     const rewind = useCallback(() => {
        if (canRewind) {
            audioPlayerRef.current.currentTime -= 5;
        }
    },[canRewind]) ;
    // 前进功能
    const fastForward = useCallback(() => {
        if (canFastForward) {
            audioPlayerRef.current.currentTime += 5;
        }
    },[canFastForward]) ;

    // 更新当前播放实时时间
    const updateCurrentTime = useCallback(()=>{
        setCurrentTime(audioPlayerRef.current.currentTime)
        setAudioDuration(audioPlayerRef.current.duration)

    },[currentTime,audioDuration])

    // 获取总时长
    const getDuration = useCallback(()=>{
        setAudioDuration(audioPlayerRef.current.duration) 
        setLoadingAudio(false)
    },[audioUrl,audioDuration, loadingAudio])


    // 音频播放器和播放按钮相关-----------

    // 格式化时间
    const formatTime = (time) => {
        if (!time) {
            return '00:00'
        }
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    };


    // 播放器的时间展示功能------
    const formattedCurrentTime = useMemo(() => {
        return formatTime(currentTime)
    }, [currentTime])
    const formattedDuration = useMemo(()=>{
        return formatTime(audioDuration)
    },[audioDuration])


    // 播放器的时间展示功能------





    // 播放进度条响应式跟进 
    useEffect(()=>{
        if (isPlaying) {
            setProgressValue(currentTime/audioDuration* 100)
        }
    },[currentTime])





    return {
        audioPlayerRef,
        progressValue,
        setProgressValue,
        currentTime, 
        setCurrentTime,
        isPlaying, 
        setIsPlaying,
        audioDuration,
        setAudioDuration,
        audioPause,
        audioPlay,
        changeAudioPlayerProgress,
        progressChange,
        progressAfterChange,
        audioUrl, 
        setAudioUrl,
        clearAudio,
        canFastForward,
        canRewind,
        audioDataDict, 
        setAudioDataDict,
        onPlay,
        onPause,
        onEnded,
        rewind,
        fastForward,
        loadingAudio, 
        setLoadingAudio,
        updateCurrentTime,
        getDuration,
        formattedCurrentTime,
        formattedDuration

    }
}