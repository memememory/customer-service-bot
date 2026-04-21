import type { FC, ReactNode } from 'react';
import { memo } from 'react';
import { useAppContext } from '@/context/AppContext';
import type { CopilotChatItem } from '@/app/components/LiveChat/types';
import type { Theme } from '@/app/components/Chat/EmbeddedChatBot/theme/theme-context';
import { CssTransform } from '@/app/components/Chat/EmbeddedChatBot/theme/utils';
import { User } from '@/app/components/base/icons/src/public/avatar';
import Avatar from '@/app/components/Widget/Avatar';
import Markdown from '@/app/components/Widget/Markdown';

type QuestionProps = {
    item: CopilotChatItem;
    questionIcon?: ReactNode;
    theme?: Theme | null | undefined;
};
const Question: FC<QuestionProps> = ({ item, questionIcon, theme }) => {
    const { userInfo } = useAppContext();
    const { content } = item;
    return (
        <div className="flex justify-end mb-2 last:mb-0 pl-[52px]">
            <div className="group relative mr-3">
                <div
                    className="px-3 py-2 text-sm text-gray-900 rounded-md bg-sky-50"
                    style={theme?.chatBubbleColorStyle ? CssTransform(theme.chatBubbleColorStyle) : {}}
                >
                    {/* {!!imgSrcs.length && <ImageGallery srcs={imgSrcs} />} */}
                    <Markdown content={content} />
                </div>
            </div>
            <div className="shrink-0 w-8 h-8">{questionIcon || <Avatar name={userInfo.name} size={32} />}</div>
        </div>
    );
};

export default memo(Question);
