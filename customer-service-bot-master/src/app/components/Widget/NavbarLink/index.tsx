import type { FC } from 'react';
import { memo, useEffect } from 'react';
import classNames from '@/utils/classnames';
import { useSelectedLayoutSegment } from 'next/navigation';
import Link from 'next/link';

type Option = {
    href: string;
    name: string;
    value: string;
    icon?: React.ReactNode;
};

type NavbarProps = {
    className?: string;
    onChange?: (v: string) => void;
    options: Option[];
};
const Navbar: FC<NavbarProps> = ({ className, onChange, options }) => {
    const segment = useSelectedLayoutSegment();
    const isActive = (routeName: string) => {
        return routeName === segment;
    };

    return (
        <div className={classNames('flex justify-center gap-1 relative p-1 rounded-full bg-gray-75', className)}>
            {options.map((option) => (
                <Link
                    key={option.name}
                    href={option.href}
                    onClick={() => onChange && onChange(option.value)}
                    className={classNames(
                        'flex items-center justify-between  h-[38px] px-6 py-2 rounded-full border-none cursor-pointer transition-all duration-300 ease-in-out',
                        'hover:bg-[#E9F0FF] hover:text-[#2563EB]',
                        isActive(option.value) && 'bg-[#E9F0FF] text-[#2563EB]'
                    )}
                >
                    {option.icon && <div className="mr-1">{option.icon}</div>}
                    <span className={classNames('mx-auto font-medium text-sm text-neutral-550 ', isActive(option.value) && 'text-[#2563EB]')}>
                        {option.name}
                    </span>
                </Link>
            ))}
        </div>
    );
};

export default memo(Navbar);
