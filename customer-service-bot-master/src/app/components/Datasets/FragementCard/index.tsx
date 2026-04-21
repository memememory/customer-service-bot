import { FC, useState } from 'react';

type FragementCardProps = {
    seqNo: string | number;
    content: string;
    charsLength?: string;
};

const FragementCard: FC<FragementCardProps> = ({ seqNo, charsLength, content }) => {
    return (
        <div className="px-4 py-4 bg-gray-75 rounded">
            <div className="flex items-center justify-between mb-2 leading-5">
                <div className="px-2 text-gray-550 border rounded-sm bg-white">#{seqNo}</div>
                <div className="text-gray-550">{content.length}字符</div>
            </div>
            <div className="text-sm text-neutral-850 font-normal leading-6">{content}</div>
        </div>
    );
};

export default FragementCard;
