import type { FC } from 'react';
import { memo } from 'react';
import type { ChatItem } from '../../types';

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

    return reasoning ? <div className="text-sm">{reasoning_content}</div> : <div className="text-sm">{content}</div>;
};

export default memo(BasicContent);
