import IconImage from '@/app/components/LiveChat/Icons/image.svg';
import IconSmile from '@/app/components/LiveChat/Icons/smile.svg';
import IconLink from '@/app/components/LiveChat/Icons/link.svg';
import IconSend from '@/app/components/LiveChat/Icons/send.svg';
import { useAppContext } from '@/context/AppContext';
import { useState, useEffect, useRef, useContext } from 'react';
import { ChatDataContext } from '../ChatWrapper';
import { Input, Message, Radio, Button } from '@arco-design/web-react';
const TextArea = Input.TextArea;
// import Textarea from 'rc-textarea';
import classNames from '@/utils/classnames';

const Editor = () => {
    const { userInfo } = useAppContext();
    const { chatData, selectedId, addMessageToChat } = useContext(ChatDataContext);
    const messageList = selectedId !== null ? chatData.find((item) => item.user_id + '&' + item.bot_id === selectedId)?.messageList : [];
    const onLineInfo = selectedId !== null ? chatData.find((item) => item.user_id + '&' + item.bot_id === selectedId) : {};
    const [query, setQuery] = useState('');
    const isUseInputMethod = useRef(false); // 是否使用输入法
    const textAreaRef = useRef(null);
    const handlequeryChange = (value) => {
        setQuery(value);
    };
    const handleKeyUp = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            // prevent send message when using input method enter
            if (!e.shiftKey && !isUseInputMethod.current) {
                handleSend();
            }
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        isUseInputMethod.current = e.nativeEvent.isComposing;
        if (e.key === 'Enter' && !e.shiftKey) {
            setQuery(query.replace(/\n$/, ''));
            e.preventDefault();
        }
    };
    const handleSend = () => {
        if (!query.trim()) {
            Message.error('请先输入');
            return;
        }
        if (!selectedId) {
            Message.error('请先选中用户');
            return;
        }
        if (onLineInfo.message_type === 'user_exit') {
            Message.error('用户已下线');
            return;
        }

        addMessageToChat(onLineInfo.conversation_id, onLineInfo.bot_id, onLineInfo.user_id, query);
        setQuery('');
    };

    const iconCls =
        'flex items-center justify-center p-1 w-6 h-6 rounded-md hover:bg-gray-150 transition-all duration-300 ease-in-out cursor-pointer';

    return (
        <div className="px-12 pb-9 mt-2">
            <div className="flex items-center justify-between w-full min-h-[108px] px-4 pt-[10px] pb-2 border border-gray-200 rounded-lg shadow-md">
                <TextArea
                    ref={textAreaRef}
                    className="w-full min-h-[100px] leading-5 max-h-none text-sm text-gray-700 border-none outline-none bg-white hover:bg-white pl-0"
                    value={query}
                    onChange={handlequeryChange}
                    onKeyUp={handleKeyUp}
                    onKeyDown={handleKeyDown}
                    // onPaste={onPaste}
                    // onDragEnter={onDragEnter}
                    // onDragLeave={onDragLeave}
                    // onDragOver={onDragOver}
                    // onDrop={onDrop}
                    autoSize
                />
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-x-3">
                        {/* <div className="w-6 h-4 font-['Roboto'] font-bold text-center leading-4 text-white rounded-md cursor-pointer bg-gradient-to-r from-[#2E9DF8] from-0% via-[#2743F6] via-50% to-[#7E36FA] to-100%">
                            AI
                        </div> */}
                        {/* <div className={iconCls}>
                            <IconImage className="w-4 h-4" />
                        </div> */}
                        {/* <div className={iconCls}>
                            <IconSmile />
                        </div> */}
                        {/* <div className={iconCls}>
                            <IconLink className="w-4 h-4" />
                        </div> */}
                    </div>
                    <div className="cursor-pointer" onClick={handleSend}>
                        <IconSend className="w-4 h-4 fill-black/35 hover:fill-primary-600 transition-all duration-300 ease-in-out" />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Editor;
