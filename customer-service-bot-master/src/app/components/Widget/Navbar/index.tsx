import type { FC } from 'react';
import { memo } from 'react';
import classNames from '@/utils/classnames';

type Option = {
    value: string;
    text: string;
    icon?: React.ReactNode;
};

type NavbarProps = {
    className?: string;
    active: string;
    onChange: (v: string) => void;
    options: Option[];
};
const Navbar: FC<NavbarProps> = ({ className, active, onChange, options }) => {
    return (
        <div className={classNames('flex justify-center gap-1 relative p-1 rounded-full bg-gray-75', className)}>
            {options.map((option) => (
                <div
                    key={option.value}
                    onClick={() => onChange(option.value)}
                    className={classNames(
                        'flex items-center justify-between  h-[38px] px-6 py-2 rounded-full border-none cursor-pointer transition-all duration-300 ease-in-out',
                        'hover:bg-[#ECF3FF] hover:text-[#2563EB]',
                        active === option.value && 'bg-[#ECF3FF] shadow-xs text-[#2563EB]'
                    )}
                >
                    {option.icon && <div className="mr-1">{option.icon}</div>}
                    <span className="mx-auto font-medium text-sm text-neutral-550">{option.text}</span>
                </div>
            ))}
        </div>
    );
};

export default memo(Navbar);
