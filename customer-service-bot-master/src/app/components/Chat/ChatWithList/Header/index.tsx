import type { FC } from 'react';
import { memo } from 'react';
import { isMobile } from 'react-device-detect';
import classNames from '@/utils/classnames';
import IconFold from '@/assets/icons/fold.svg';

type HeaderProps = {
    title: string;
    onToggleCitationPanel?: () => void;
};
const Header: FC<HeaderProps> = ({ title, onToggleCitationPanel }) => {
    return (
        <div
            className={classNames(
                'sticky top-0 flex items-center px-8 h-16 bg-white/80 border-b-[0.5px] border-b-gray-100 backdrop-blur-md z-10',
                isMobile && '!h-12'
            )}
        >
            <div className="flex items-center justify-between w-full">
                <div className="grow text-base font-medium text-neutral-950">{title}</div>
                {!isMobile && (
                    <div className="w-6 h-6 flex items-center justify-center cursor-pointer" onClick={onToggleCitationPanel}>
                        <IconFold className="w-4 h-4" />
                    </div>
                )}
            </div>
        </div>
    );
};

export default memo(Header);
