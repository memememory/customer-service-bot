import { memo } from 'react';
import classNames from '@/utils/classnames';

type BadgeProps = {
    className?: string;
    text: string;
    uppercase?: boolean;
};

const Badge = ({ className, text, uppercase = true }: BadgeProps) => {
    return (
        <div
            className={classNames(
                'inline-flex items-center px-[6px] py-[1px] h-5 rounded border border-divider-deep  leading-3 text-gray-550',
                uppercase ? 'system-2xs-medium-uppercase' : 'system-xs-medium',
                className
            )}
        >
            {text}
        </div>
    );
};

export default memo(Badge);
