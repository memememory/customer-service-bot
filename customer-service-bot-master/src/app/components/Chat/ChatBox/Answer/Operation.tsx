import type { FC } from 'react';
import { memo, useMemo, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import classNames from '@/utils/classnames';
import { useChatContext } from '@/app/components/Chat/ChatBox/ChatContext';
import type { ChatItem } from '../../types';

import CopyBtn from '@/app/components/Widget/CopyBtn';
import RegenerateBtn from '@/app/components/Widget/RegenerateBtn';
import Tooltip from '@/app/components/Widget/Tooltip';
import IconLike from '@/assets/icons/like.svg';
import IconLikeSolid from '@/assets/icons/likeSolid.svg';
import IconDislike from '@/assets/icons/dislike.svg';
import IconDislikeSolid from '@/assets/icons/dislikeSolid.svg';
import { IconEdit, IconFolderAdd } from '@arco-design/web-react/icon';

type OperationProps = {
    className?: string;
    item: ChatItem;
    question: string;
    index: number;
    showPromptLog?: boolean;
    // maxSize: number;
    // contentWidth: number;
    hasWorkflowProcess: boolean;
    noChatInput?: boolean;
    addMark?: boolean;
    logsList?: boolean;
    onDrawer: any;
};
const Operation: FC<OperationProps> = ({
    className,
    item,
    question,
    index,
    showPromptLog,
    hasWorkflowProcess,
    noChatInput,
    addMark,
    onDrawer,
    logsList,
}) => {
    const { t } = useTranslation();
    const {
        config,
        // onAnnotationAdded,
        // onAnnotationEdited,
        // onAnnotationRemoved,
        onFeedback,
        onRegenerate,
    } = useChatContext();

    const { id, isOpeningStatement, content, feedback, adminFeedback } = item;

    const [tempFeedback, setTempFeedback] = useState(config?.supportAnnotation ? adminFeedback : feedback);
    const handleFeedback = async (rating: 'like' | 'dislike' | null) => {
        if (!config?.supportFeedback || !onFeedback) return;

        await onFeedback?.(id, { rating });
        setTempFeedback({ rating });
    };

    return (
        <div className={classNames('flex items-center justify-end gap-x-2', className)}>
            {!isOpeningStatement && <CopyBtn value={content} />}
            {!isOpeningStatement && !noChatInput && !logsList && <RegenerateBtn onClick={() => onRegenerate?.(item)} />}
            {!isOpeningStatement && addMark && (
                <>
                    <Tooltip popupContent={'编辑答案'}>
                        <div
                            className="flex items-center justify-center transition-colors ease-in-out duration-150 cursor-pointer"
                            onClick={onDrawer}
                        >
                            <IconEdit className="w-4 h-4  text-[#00000040] transition-colors ease-in-out duration-150 cursor-pointer" />
                        </div>
                    </Tooltip>
                </>
            )}
            {!tempFeedback?.rating && onFeedback && !isOpeningStatement && (
                <>
                    <Tooltip popupContent={t('appDebug.operation.agree')}>
                        <div className="flex items-center justify-center" onClick={() => handleFeedback('like')}>
                            <IconLike className="w-4 h-4 fill-black/25 hover:fill-black/45 transition-colors ease-in-out duration-150 cursor-pointer" />
                        </div>
                    </Tooltip>
                    <Tooltip popupContent={t('appDebug.operation.disagree')}>
                        <div
                            className="flex items-center justify-center transition-colors ease-in-out duration-150 cursor-pointer"
                            onClick={() => handleFeedback('dislike')}
                        >
                            <IconDislike className="w-4 h-4 fill-black/25 hover:fill-black/45 transition-colors ease-in-out duration-150 cursor-pointer" />
                        </div>
                    </Tooltip>
                </>
            )}
            {tempFeedback?.rating && onFeedback && !isOpeningStatement && (
                <>
                    <Tooltip
                        popupContent={tempFeedback.rating === 'like' ? t('appDebug.operation.cancelAgree') : t('appDebug.operation.cancelDisagree')}
                    >
                        <div
                            className="flex items-center justify-center transition-colors ease-in-out duration-150 cursor-pointer"
                            onClick={() => handleFeedback(null)}
                        >
                            {tempFeedback.rating === 'like' && (
                                <IconLikeSolid className={classNames('w-4 h-4', tempFeedback.rating === 'like' && 'fill-black/25')} />
                            )}
                            {tempFeedback.rating === 'dislike' && (
                                <IconDislikeSolid className={classNames('w-4 h-4', tempFeedback.rating === 'dislike' && 'fill-black/25')} />
                            )}
                        </div>
                    </Tooltip>
                </>
            )}
        </div>
    );
};

export default memo(Operation);
