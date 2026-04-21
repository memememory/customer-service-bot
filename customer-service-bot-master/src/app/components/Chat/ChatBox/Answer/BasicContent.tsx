import type { FC } from 'react';
import { memo } from 'react';
import type { ChatItem } from '../../types';
import Markdown from '@/app/components/Widget/Markdown';

type BasicContentProps = {
    item: ChatItem;
    reasoning?: Boolean;
};
const BasicContent: FC<BasicContentProps> = ({ item, reasoning }) => {
    const {
        // annotation,
        content,
        reasoning_content,
    } = item;

    // if (annotation?.logAnnotation) return <Markdown content={annotation?.logAnnotation.content || ''} />

    return reasoning ? (
        <Markdown content={reasoning_content} className={`${item.isError && '!text-[#F04438]'}`} />
    ) : (
        <Markdown content={content} className={`${item.isError && '!text-[#F04438]'}`} />
    );
};

export default memo(BasicContent);
