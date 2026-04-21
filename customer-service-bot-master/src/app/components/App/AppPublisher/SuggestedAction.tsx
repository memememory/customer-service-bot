import type { HTMLProps, PropsWithChildren } from 'react';
import classNames from '@/utils/classnames';
import { IoMdArrowForward } from 'react-icons/io';
import IconArrowUpRight from '@/assets/icons/arrowUpRight.svg';

export type SuggestedActionProps = PropsWithChildren<
    HTMLProps<HTMLAnchorElement> & {
        icon?: React.ReactNode;
        link?: string;
        disabled?: boolean;
        target?: '_blank' | '_self';
    }
>;

const SuggestedAction = ({ icon, link, disabled, children, target = '_blank', className, ...props }: SuggestedActionProps) => (
    <a
        href={disabled ? undefined : link}
        target={target}
        rel="noreferrer"
        className={classNames(
            'flex justify-start items-center gap-2 h-[32px] px-2 py-[2px] bg-gray-100 rounded-lg transition-colors',
            disabled ? 'shadow-xs opacity-30 cursor-not-allowed' : 'hover:bg-primary-50 hover:text-primary-600 cursor-pointer',
            className
        )}
        {...props}
    >
        <div className="relative w-4 h-4 flex items-center">{icon}</div>
        <div className="grow shrink basis-0 text-[13px] font-medium">{children}</div>
        {target === '_blank' ? <IconArrowUpRight className="w-4 h-4 fill-gray-550" /> : <IoMdArrowForward className="w-4 h-4 fill-gray-550" />}
    </a>
);

export default SuggestedAction;
