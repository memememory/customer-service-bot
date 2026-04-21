'use client';

import type { FC, ReactNode } from 'react';
import { memo } from 'react';
import { isMobile } from 'react-device-detect';
import type { ChatItem } from '../../types';
import type { Theme } from '@/app/components/Chat/EmbeddedChatBot/theme/theme-context';
import { CssTransform } from '@/app/components/Chat/EmbeddedChatBot/theme/utils';
import { User } from '@/app/components/base/icons/src/public/avatar';
import { QuestionTriangle } from '@/app/components/base/icons/src/vender/solid/general';
import Markdown from '@/app/components/Widget/Markdown';
import { formatLocaleTime } from '@/utils/dayjs';

type QuestionProps = {
    item: ChatItem;
    newValue: string; // 更新后的问题
    questionIcon?: ReactNode;
    theme: Theme | null | undefined;
    onMouseUp: (event: any) => void;
};
const Question: FC<QuestionProps> = ({ item, questionIcon, theme, newValue, onMouseUp: handleMouseUp }) => {
    const { content } = item;

    return (
        <div className="flex justify-end mb-4 last:mb-0 pl-10" onMouseUp={handleMouseUp}>
            <div className="group relative mr-4 break-all">
                <QuestionTriangle
                    className="absolute -right-2 top-0 w-2 h-3 text-[#D1E9FF]/50"
                    style={theme ? { color: theme.chatBubbleColor } : {}}
                />
                <div
                    className="px-4 py-3 bg-[#D1E9FF]/50 rounded-b-2xl rounded-tl-2xl text-sm text-gray-900 "
                    style={theme?.chatBubbleColorStyle ? CssTransform(theme.chatBubbleColorStyle) : {}}
                >
                    {/* {!!imgSrcs.length && <ImageGallery srcs={imgSrcs} />} */}
                    <Markdown content={newValue ? newValue : content} />
                </div>
                {item.created_time && (
                    <div className="text-right text-xs font-normal text-black/50 leading-5">{formatLocaleTime(item.created_time)}</div>
                )}
            </div>
            <div className="shrink-0 w-10 h-10">
                {questionIcon || (
                    <div className="w-full h-full rounded-full border-[0.5px] border-black/5">
                        <User className="w-full h-full" />
                    </div>
                )}
            </div>
        </div>
    );
};

export default memo(Question);
