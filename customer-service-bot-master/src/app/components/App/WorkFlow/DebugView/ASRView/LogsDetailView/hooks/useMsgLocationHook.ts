
// 位置定位hook

import { useCallback, useState } from "react"

// 
export const useMsgLocationHook = ()=>{

    // 时间数组
    const [timesArray, setTimesArray] = useState([])

    

    // 分组功能
    const transformTimesArray = (msgList:{id: string, key: string, content: string, role: string, extradata: {start_time:number}}[])=>{
        // 将单条msg转换成时间数组
        const transformTimesArrayFromMsgItem = (data: {id: string, key: string, role: string, content: string, extradata: {start_time:number}}, end_time: number)=>{
            return {
                id: data.key,
                start_time: data.extradata.start_time,
                content: data.content,
                end_time,
                role: data.role
            }
        }
        // 根据“结束通话”文案分隔数组
        let result = []
        let temp = []
        msgList.forEach((i,index)=>{
            // 9999999999 代表无限大
            temp.push(transformTimesArrayFromMsgItem(i,msgList[index + 1]&& msgList[index + 1].extradata.start_time > 0 ? msgList[index + 1].extradata.start_time-1: 9999999999))
            // 分隔数组
            if (i.content.includes('结束通话')) {
                result.push(temp.filter(i=>i.role !== 'system'))
                temp = []
            }
        })
        setTimesArray(result)
    }

    const [currentTimeIndex, setCurrentTimeIndex] = useState(-1)
    // 根据时间定位消息id
    const locationMsgByTime = useCallback((time: number, callId: number)=>{
        let msgIdx = -1
        msgIdx = timesArray[callId] && timesArray[callId].findIndex((i:{id: string, start_time: number, end_time: number,content: string})=>{
            return time > i.start_time && time < i.end_time
        })

        if (msgIdx === -1) {
            msgIdx = timesArray[callId] && timesArray[callId].findIndex((i:{id: string, start_time: number, end_time: number,content: string})=>{
                return  time < i.start_time
            })
        }

        if (msgIdx > -1 && msgIdx !== currentTimeIndex) {
            return timesArray[callId][msgIdx].id
        }
        return -1
    },[timesArray]) 

    return {
        timesArray,
        setTimesArray,
        transformTimesArray,
        locationMsgByTime
    }
}