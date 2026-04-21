import { type FC, memo, useRef, useState } from 'react';
import { useContext } from 'use-context-selector';
import { useTranslation } from 'react-i18next';
import Textarea from 'rc-textarea';
import classNames from '@/utils/classnames';
import { CssTransform } from '../../EmbeddedChatBot/theme/utils';

import { Message } from '@arco-design/web-react';
import Tooltip from '@/app/components/Widget/Tooltip';

import { XCircle } from '@/app/components/base/icons/src/vender/solid/general';
// import { Send03 } from '@/app/components/base/icons/src/vender/solid/communication'
import IconSend from '@/assets/icons/send.svg';

import type { EnableType, OnSend } from '../../types';
import type { Theme } from '../../EmbeddedChatBot/theme/theme-context';

type ChatInputProps = {
    // visionConfig?: VisionConfig
    speechToTextConfig?: EnableType;
    onSend?: OnSend;
    theme?: Theme | null;
    noSpacing?: boolean;
};
const ChatInput: FC<ChatInputProps> = ({
    // visionConfig,
    speechToTextConfig,
    onSend,
    theme,
    noSpacing,
}) => {
    const { t } = useTranslation();
    const isDragActive = false; // 暂不支持拖拽

    const textAreaRef = useRef(null);
    const [query, setQuery] = useState('');

    const isUseInputMethod = useRef(false); // 是否使用输入法
    const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const value = e.target.value;
        setQuery(value);
    };

    const handleSend = () => {
        if (onSend) {
            if (!query || !query.trim()) {
                Message.info(t('share.errorMessage.queryRequired'));
                return;
            }
            onSend(query, []);
            setQuery('');
            //   onClearFile()
        }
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

    const [isActiveIconFocused, setActiveIconFocused] = useState(false);
    const sendIconThemeStyle = theme
        ? {
              color: isActiveIconFocused || query || query.trim() !== '' ? theme.primaryColor : '#d1d5db',
          }
        : {};

    const renderSendBtn = (
        <div
            className="group flex items-center justify-center w-8 h-8 rounded hover:bg-[#EBF5FF] cursor-pointer"
            onMouseEnter={() => setActiveIconFocused(true)}
            onMouseLeave={() => setActiveIconFocused(false)}
            onClick={handleSend}
            style={isActiveIconFocused ? CssTransform(theme?.chatBubbleColorStyle ?? '') : {}}
        >
            <IconSend
                style={sendIconThemeStyle}
                className={classNames('w-5 h-5 fill-gray-400 group-hover:fill-primary-600', !!query.trim() && 'fill-primary-600')}
            />
        </div>
    );

    return (
        <div className={classNames('relative', !noSpacing && 'px-8')}>
            <div
                className={classNames(
                    'p-[5.5px] max-h-[150px] bg-white border-[1.5px] border-gray-200 rounded overflow-y-auto',
                    isDragActive && 'border-primary-600',
                    'mb-2'
                )}
            >
                <Textarea
                    ref={textAreaRef}
                    className={classNames(
                        'block w-full px-2 pr-[118px] py-[7px] leading-5 max-h-none text-sm text-gray-700 outline-none appearance-none resize-none'
                    )}
                    value={query}
                    onChange={handleContentChange}
                    onKeyUp={handleKeyUp}
                    onKeyDown={handleKeyDown}
                    // onPaste={onPaste}
                    // onDragEnter={onDragEnter}
                    // onDragLeave={onDragLeave}
                    // onDragOver={onDragOver}
                    // onDrop={onDrop}
                    autoSize
                />
                <div className={classNames('absolute bottom-[7px] flex items-center h-8', noSpacing ? 'right-2' : 'right-10')}>
                    <div className="flex items-center px-1 h-5 rounded-md bg-gray-100 text-xs font-medium text-gray-500">{query.trim().length}</div>
                    {query && (
                        <div
                            className="flex justify-center items-center ml-2 w-8 h-8 cursor-pointer hover:bg-gray-100 rounded-lg"
                            onClick={() => setQuery('')}
                        >
                            <XCircle className="w-4 h-4 text-[#98A2B3]" />
                        </div>
                    )}
                    <div className="mx-2 w-[1px] h-4 bg-gray-100" />
                    <Tooltip
                        popupContent={
                            <div>
                                <div>{t('common.operation.send')} Enter</div>
                                <div>{t('common.operation.lineBreak')} Shift Enter</div>
                            </div>
                        }
                    >
                        {renderSendBtn}
                    </Tooltip>
                </div>
            </div>
        </div>
    );
};

export default ChatInput;
