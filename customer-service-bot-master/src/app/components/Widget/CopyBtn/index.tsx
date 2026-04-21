'use client';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import copy from 'copy-to-clipboard';
import { Message } from '@arco-design/web-react';
import classNames from '@/utils/classnames';
import IconCopy from '@/assets/icons/copy.svg';
import IconCopySolid from '@/assets/icons/copySolid.svg';
import Tooltip from '@/app/components/Widget/Tooltip';

type ICopyBtnProps = {
    value: string;
    className?: string;
    isPlain?: boolean;
    iconClassName?: string;
    copiedIcon?: boolean;
};

const CopyBtn = ({ value, className, isPlain, iconClassName, copiedIcon = true }: ICopyBtnProps) => {
    const [isCopied, setIsCopied] = useState(false);
    const { t } = useTranslation();

    return (
        <Tooltip popupContent={isCopied ? t('appApi.copied') : t('appApi.copy')}>
            <div
                className={classNames('flex items-center justify-center cursor-pointer transition-colors ease-in-out duration-150', className)}
                onClick={() => {
                    copy(value);
                    Message.success(t('appApi.copied'));
                    setIsCopied(true);
                }}
            >
                {isCopied && copiedIcon ? (
                    <IconCopySolid
                        className={classNames('w-4 h-4 fill-black/25 hover:fill-black/45 transition ease-in-out duration-150', iconClassName)}
                    />
                ) : (
                    <IconCopy
                        className={classNames('w-4 h-4 fill-black/25 hover:fill-black/45 transition ease-in-out duration-150', iconClassName)}
                    />
                )}
            </div>
        </Tooltip>
    );
};

export default CopyBtn;
