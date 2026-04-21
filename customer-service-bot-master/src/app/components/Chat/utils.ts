import { UUID_NIL } from './constants';
import type { ChatItem } from './types';
import { useState, useRef, useEffect } from 'react';

function getLastAnswer(chatList: ChatItem[]) {
    for (let i = chatList.length - 1; i >= 0; i--) {
        const item = chatList[i];
        if (item.isAnswer && !item.isOpeningStatement) return item;
    }
    return null;
}
// 旧版本历史聊天记录，只有机器人
function NOTappendQAToChatList(chatList: ChatItem[], item: any) {
    // we append answer first and then question since will reverse the whole chatList later
    chatList.push({
        id: item.id,
        content: item.answer,
        reasoning_content: item.reasoning_content,
        //   agent_thoughts: addFileInfos(item.agent_thoughts ? sortAgentSorts(item.agent_thoughts) : item.agent_thoughts, item.message_files),
        feedback: item.feedback,
        isAnswer: true,
        citation: item.retriever_resources,
        message_files: item.message_files?.filter((file: any) => file.belongs_to === 'assistant') || [],
    });
    chatList.push({
        id: `question-${item.id}`,
        content: item.query,
        isAnswer: false,
        message_files: item.message_files?.filter((file: any) => file.belongs_to === 'user') || [],
    });
}
// 新版本历史聊天记录，有机器人和坐席
function appendQAToChatList(chatList: ChatItem[], item: any) {
    // we append answer first and then question since will reverse the whole chatList later
    if (item.role === 'assistant' || item.role === 'agent') {
        chatList.push({
            id: item.id,
            content: item.content,
            reasoning_content: item.reasoning_content,
            //   agent_thoughts: addFileInfos(item.agent_thoughts ? sortAgentSorts(item.agent_thoughts) : item.agent_thoughts, item.message_files),
            feedback: item.feedback,
            isAnswer: true,
            citation: item.retriever_resources,
            message_files: item.message_files?.filter((file: any) => file.belongs_to === 'assistant') || [],
        });
    }
    if (item.role === 'user') {
        chatList.push({
            id: `question-${item.id}`,
            content: item.content,
            isAnswer: false,
            message_files: item.message_files?.filter((file: any) => file.belongs_to === 'user') || [],
        });
    }
}

/**
 * 从会话的所有消息中计算最新的消息列表。
 *
 * @param fetchedMessages - 从后端获取的聊天记录列表数据，按 created_at 降序排列，包括会话的所有扁平化历史消息。
 * @returns 一个表示最新消息列表的 ChatItem 数组。
 */
function getPrevChatList(fetchedMessages: any[]) {
    const ret: ChatItem[] = [];
    // let nextMessageId = null;

    for (const item of fetchedMessages) {
        appendQAToChatList(ret, item);

        // // if (!item.parent_message_id) {
        // //     appendQAToChatList(ret, item);
        // //     break;
        // // }

        // if (!nextMessageId) {
        //     appendQAToChatList(ret, item);
        //     nextMessageId = item.parent_message_id;
        // } else {
        //     console.log('----------appendQAToChatList------------');
        //     if (item.id === nextMessageId || nextMessageId === UUID_NIL) {
        //         appendQAToChatList(ret, item);
        //         nextMessageId = item.parent_message_id;
        //     }
        // }
    }
    return ret;
}

const useCalculateSelectionPositionHook = ()=>{
    const toolRef = useRef<HTMLDivElement> (null); // 用于引用工具按钮区域
    const pageContainerRef = useRef<HTMLDivElement>(null); // 用于引用最外层容器

    const [showTool, setShowTool] = useState(false);
    const [toolPosition, setToolPosition] = useState({ x: 0, y: 0 });
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [selectedTxt, setSelectedTxt] = useState('');

    // 鼠标松开时获取选中的文本
    const handleMouseUp = () => {
        const selection = window.getSelection();
        if (selection.toString().trim()) {
            
        const range = selection.getRangeAt(0);
        
        const rect = range.getBoundingClientRect();

        // 计算工具按钮区域的初始位置
        const initialX = rect.left + window.scrollX;
        const initialY = rect.bottom + window.scrollY; // 工具按钮区域展示在选中文字的正下方

        // 检查是否超出 page-container 的边界
        const adjustedPosition = adjustToolPosition(initialX, initialY);

        setToolPosition(adjustedPosition);
            setSelectedTxt(selection.toString().trim());
        // 延迟 100ms 显示工具按钮区域
        setTimeout(() => {
            setShowTool(true);
        }, 100);
        }
    };

    // 调整工具按钮区域的位置，确保不超出 page-container 的边界
    const adjustToolPosition = (x, y) => {
        
        if (!pageContainerRef.current || !toolRef.current) return { x, y };
    
        const pageContainerRect = pageContainerRef.current.getBoundingClientRect();
        const toolWidth = 110; // 工具按钮区域的宽度
        const toolHeight = 30; // 工具按钮区域的高度（假设为 30px）
    
        let adjustedX = x;
        let adjustedY = y;
        
        // 检查是否超出右边界
        if (x + toolWidth > pageContainerRect.right) {
          adjustedX = pageContainerRect.right - toolWidth;
        //   console.log('检查是否超出右边界',adjustedX);
          
        }
    
        // 检查是否超出左边界
        if (x < pageContainerRect.left) {
          adjustedX = pageContainerRect.left;
        //   console.log('检查是否超出左边界', adjustedX);
        }
    
        // 检查是否超出下边界
        if (y + toolHeight > pageContainerRect.bottom) {
          adjustedY = y - toolHeight; // 如果超出下边界，将工具按钮区域向上调整
        //   console.log('检查是否超出下边界', adjustedY);
        }
    
        // 确保工具按钮区域不会超出上边界
        if (adjustedY < pageContainerRect.top) {
          adjustedY = pageContainerRect.top;
        //   console.log('确保工具按钮区域不会超出上边界', adjustedY);
        }
    
        return { x: adjustedX, y: adjustedY };
    };

    // 点击“添加同义词”按钮
    const handleAddSelectedTxt = () => {
        setShowTool(false);
        setIsModalVisible(true);
    };

    // 关闭工具按钮区域（点击页面其他地方）
    const handleClickOutside = (event) => {
        if (toolRef.current && !toolRef.current.contains(event.target)) {
        setShowTool(false); // 隐藏工具按钮区域
        }
    };

    // 添加和移除全局点击事件监听器
    useEffect(() => {
        document.addEventListener('click', handleClickOutside);
        return () => {
        document.removeEventListener('click', handleClickOutside);
        };
    }, []);


    return {
        toolRef,
        pageContainerRef,
        showTool,
        toolPosition,
        selectedTxt,
        isModalVisible,
        setIsModalVisible,
        setShowTool,
        setSelectedTxt,
        // 方法
        handleMouseUp,
        handleAddSelectedTxt,
    }
}

export {
    // getProcessedInputsFromUrlParams,
    getLastAnswer,
    getPrevChatList,
    useCalculateSelectionPositionHook
};
