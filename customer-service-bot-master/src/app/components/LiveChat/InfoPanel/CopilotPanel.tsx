import AnswerItem from './Answer/AnswerItem';
import QuestionItem from './Question';
import IconBulb from '@/app/components/LiveChat/Icons/bulb.svg';
import IconSend from '@/app/components/LiveChat/Icons/send.svg';
import { useAppContext } from '@/context/AppContext';
import { useState, useEffect, useRef, useContext } from 'react';

// 假设的接口 URL，需要替换为实际的接口地址
const API_URL = 'https://your-api-url.com';

const CopilotPanel = () => {
    const { userInfo } = useAppContext();
    const [content, setContent] = useState('');
    const [messageList, setMessageList] = useState([]); // 重命名状态变量

    const handleInputChange = (e) => {
        setContent(e.currentTarget.value); // 修正为 value
    };

    const handleSendMessage = async () => {
        if (content.trim() === '') return;

        const newQuestion = {
            id: Date.now().toString(), // 使用时间戳作为新的 id
            content: content,
            isAnswer: false,
        };

        // 将新问题添加到消息列表
        setMessageList((prevList) => [...prevList, newQuestion]);

        try {
            // 调用接口
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ question: content }), // 假设接口需要的请求体格式
            });

            const data = await response.json();

            const newAnswer = {
                id: Date.now().toString(), // 使用时间戳作为新的 id
                content: data.answer, // 假设接口返回的数据结构为 { answer: '...' }
                isAnswer: true,
            };

            // 将接口返回的答案添加到消息列表
            setMessageList((prevList) => [...prevList, newAnswer]);
        } catch (error) {
            console.error('接口调用失败:', error);
        }

        setContent('');
    };

    return (
        <div className="flex flex-col gap-y-4 h-full">
            <div className="grow px-6 pt-4 flex flex-col gap-y-4 overflow-y-auto">
                {messageList.map((item) =>
                    item.isAnswer ? <AnswerItem key={item.id} content={item.content} /> : <QuestionItem key={item.id} item={item} />
                )}
            </div>
            {/* <div className="px-6 flex flex-col gap-y-2 min-h-0">
                <div className="h-[38px] p-[1px] rounded-md bg-gradient-to-r from-gray-200 to-white cursor-pointer">
                    <div className="flex items-center h-full gap-x-2 bg-white rounded-md px-4 py-2">
                        <IconBulb className="w-4 h-4" />
                        <div>Why I don't have WeLiDai？</div>
                    </div>
                </div>
            </div> */}
            <div className="px-6 mb-9">
                <div className="h-[46px] p-[1px] rounded-md bg-gradient-to-r from-gray-200 to-white drop-shadow-lg">
                    <div className="flex items-center h-full gap-x-2 bg-gradient-to-r from-white to-[#edf6fd] rounded-md px-3 py-3">
                        <input
                            type="text"
                            className="w-full h-[22px] bg-transparent outline-none"
                            placeholder="Ask anything"
                            value={content}
                            onChange={handleInputChange}
                        />
                        <IconSend className="w-4 h-4 fill-black/35 cursor-pointer" onClick={handleSendMessage} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CopilotPanel;
