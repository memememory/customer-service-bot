'use client';
import type { FC } from 'react';
import React, { useEffect, useRef, useState } from 'react';
import { RiDeleteBinLine, RiEditLine } from '@remixicon/react';
import { useTranslation } from 'react-i18next';
import { useBoolean } from 'ahooks';
import IconAction from '@/assets/icons/action.svg';
import { Pin02 } from '@/app/components/base/icons/src/vender/line/general';

import s from './style.module.css';
import classNames from '@/utils/classnames';
import { PortalFollower, PortalFollowerContent, PortalFollowerTrigger } from '@/app/components/Widget/PortalFollower';

export type IItemOperationProps = {
    className?: string;
    isItemHovering?: boolean;
    isPinned: boolean;
    showRenameConversation?: boolean;
    onRenameConversation?: () => void;
    showDelete: boolean;
    togglePin: () => void;
    onDelete: () => void;
};

const ItemOperation: FC<IItemOperationProps> = ({
    className,
    isItemHovering,
    isPinned,
    togglePin,
    showRenameConversation,
    onRenameConversation,
    showDelete,
    onDelete,
}) => {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const ref = useRef(null);
    const [isHovering, { setTrue: setIsHovering, setFalse: setNotHovering }] = useBoolean(false);

    useEffect(() => {
        if (!isItemHovering && !isHovering) setOpen(false);
    }, [isItemHovering, isHovering]);

    return (
        <PortalFollower open={open} onOpenChange={setOpen} placement="bottom-end" offset={4}>
            <PortalFollowerTrigger onClick={() => setOpen((v) => !v)}>
                <div
                    className={classNames(
                        className,
                        s.btn,
                        'group flex items-center justify-center h-6 w-6 rounded-md border-none py-1',
                        (isItemHovering || open) && `${s.open} !bg-gray-100 !shadow-none`
                    )}
                >
                    <IconAction className={classNames('hidden group-hover:block w-4 h-4', open && 'block !bg-gray-100')} />
                </div>
            </PortalFollowerTrigger>
            <PortalFollowerContent className="z-50">
                <div
                    ref={ref}
                    className={'min-w-[120px] p-1 bg-white rounded-lg border border--gray-200 shadow-lg'}
                    onMouseEnter={setIsHovering}
                    onMouseLeave={setNotHovering}
                    onClick={(e) => {
                        e.stopPropagation();
                    }}
                >
                    <div className={classNames(s.actionItem, 'group hover:bg-gray-50')} onClick={togglePin}>
                        <Pin02 className="shrink-0 w-4 h-4 text-gray-500" />
                        <span className={s.actionName}>{isPinned ? t('explore.sidebar.action.unpin') : t('explore.sidebar.action.pin')}</span>
                    </div>
                    {showRenameConversation && (
                        <div className={classNames(s.actionItem, 'hover:bg-gray-50 group')} onClick={onRenameConversation}>
                            <RiEditLine className="shrink-0 w-4 h-4 text-gray-500" />
                            <span className={s.actionName}>{t('explore.sidebar.action.rename')}</span>
                        </div>
                    )}
                    {showDelete && (
                        <div className={classNames(s.actionItem, s.deleteActionItem, 'hover:bg-gray-50 group')} onClick={onDelete}>
                            <RiDeleteBinLine
                                className={classNames(s.deleteActionItemChild, 'shrink-0 w-4 h-4 stroke-current text-gray-500 stroke-2')}
                            />
                            <span className={classNames(s.actionName, s.deleteActionItemChild)}>{t('explore.sidebar.action.delete')}</span>
                        </div>
                    )}
                </div>
            </PortalFollowerContent>
        </PortalFollower>
    );
};
export default React.memo(ItemOperation);
