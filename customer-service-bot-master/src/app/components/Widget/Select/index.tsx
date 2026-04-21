'use client';

import type { FC } from 'react';
import React, { useState, useCallback, useRef } from 'react';
import { ChevronDownIcon } from '@heroicons/react/20/solid';
import { Check } from '@/app/components/base/icons/src/vender/line/general';
import { useTranslation } from 'react-i18next';
import classNames from '@/utils/classnames';
import { PortalFollower, PortalFollowerContent, PortalFollowerTrigger } from '@/app/components/Widget/PortalFollower';
import { SelectOption } from './type';

interface SelectProps {
    value: string | number;
    className?: string;
    disabled?: boolean;
    popupClassName?: string;
    style?: React.CSSProperties;
    options: SelectOption[];
    placeholder?: string;
    size?: 'small' | 'medium' | 'large';
    onSelect: (value: SelectOption, e: React.MouseEvent) => void;
    onClick?: (e: React.MouseEvent) => void;
}

const SIZE_CLASSES = {
    small: {
        height: 'h-8',
        padding: 'px-2',
        fontSize: 'text-sm',
    },
    medium: {
        height: 'h-9',
        padding: 'px-2.5',
        fontSize: 'text-sm',
    },
    large: {
        height: 'h-10',
        padding: 'px-3',
        fontSize: 'text-sm',
    },
} as const;

const Select: FC<SelectProps> = ({ value, style, className, onSelect, options, placeholder, popupClassName, onClick, size = 'medium', disabled }) => {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const triggerRef = useRef<HTMLDivElement>(null);
    const localPlaceholder = placeholder || t('common.placeholder.select');
    const selectedItem = options.find((item) => item.value === value);
    const sizeClass = SIZE_CLASSES[size];

    const handleTriggerClick = useCallback(
        (e: React.MouseEvent) => {
            e.stopPropagation();
            if (disabled) return;
            onClick?.(e);
            setOpen((v) => !v);
        },
        [onClick, disabled]
    );

    const handleOptionClick = useCallback(
        (item: SelectOption, e: React.MouseEvent) => {
            e.stopPropagation();
            if (disabled) return;
            onSelect(item, e);
            setOpen(false);
        },
        [onSelect, disabled]
    );

    const triggerClasses = classNames(
        'rounded-md bg-gray-100 cursor-pointer',
        sizeClass.height,
        sizeClass.fontSize,
        sizeClass.padding,
        className,
        disabled && 'opacity-50'
    );

    const optionClasses = classNames(
        'flex items-center justify-between px-2.5 h-9 cursor-pointer hover:bg-gray-100 text-gray-700',
        sizeClass.height,
        sizeClass.fontSize,
        sizeClass.padding
    );

    const popupClasses = classNames(
        'py-1 text-base focus:outline-none sm:text-sm border-[0.5px] border-gray-200 rounded-md shadow-lg bg-white',
        sizeClass.fontSize,
        popupClassName
    );

    return (
        <PortalFollower open={open} onOpenChange={setOpen} placement="bottom-start" offset={4}>
            <PortalFollowerTrigger ref={triggerRef} onClick={handleTriggerClick} className={triggerClasses} style={style}>
                <div className="flex items-center justify-between h-full text-sm" title={selectedItem?.name}>
                    <span className={classNames('grow truncate', !selectedItem?.name && 'text-gray-400')}>
                        {selectedItem?.name ?? localPlaceholder}
                    </span>
                    <ChevronDownIcon className="shrink-0 h-4 w-4 text-gray-400" />
                </div>
            </PortalFollowerTrigger>
            <PortalFollowerContent className={classNames('z-[9999]', popupClasses)} style={{ width: triggerRef.current?.offsetWidth }}>
                <div className="max-h-60 overflow-auto ">
                    {options.map((item) => (
                        <div key={item.value} className={optionClasses} title={item.name} onClick={(e) => handleOptionClick(item, e)}>
                            <span className="w-0 grow truncate" title={item.name}>
                                {item.name}
                            </span>
                            {item.value === value && <Check className="shrink-0 h-4 w-4 text-primary-600" />}
                        </div>
                    ))}
                </div>
            </PortalFollowerContent>
        </PortalFollower>
    );
};

export default React.memo(Select);
