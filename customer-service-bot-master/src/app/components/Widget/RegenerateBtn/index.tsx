'use client';
import { t } from 'i18next';
import classNames from '@/utils/classnames';
import Tooltip from '@/app/components/Widget/Tooltip';
import IconRefresh from '@/assets/icons/refresh.svg';

type Props = {
    className?: string;
    onClick?: () => void;
};

const RegenerateBtn = ({ className, onClick }: Props) => {
    return (
        <Tooltip popupContent={t('appApi.regenerate') as string}>
            <div className={classNames('flex items-center justify-center cursor-pointer', className)} onClick={() => onClick?.()}>
                <IconRefresh className="w-4 h-4 fill-black/25 hover:fill-black/45 transition-colors ease-in-out duration-150 cursor-pointer" />
            </div>
        </Tooltip>
    );
};

export default RegenerateBtn;
