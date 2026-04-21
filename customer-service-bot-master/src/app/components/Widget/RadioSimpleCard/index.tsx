'use client';

import type { FC } from 'react';
import React from 'react';
import style from './style.module.css';
import classNames from '@/utils/classnames';
import { useRadioGroup } from '@/app/components/Widget/RadioGroup/GroupContext';

type Props = {
    className?: string;
    title: string | JSX.Element | null;
    description: string;
    checked?: boolean;
    value: string | number;
    onChange?: (value: string | number) => void;
    extra?: React.ReactNode;
}

const RadioSimpleCard: FC<Props> = ({
    className,
    title,
    description,
    checked,
    value,
    onChange,
    extra,
}) => {
    const { direction, value: radioValue, onChange: onChangeGroup } = useRadioGroup();
    const onChangeRadio = (value: string | number) => {
        onChangeGroup(value)
        onChange?.(value)
    }
    const isChecked = checked || radioValue === value || (checked === undefined && radioValue === value);
    return (
        <div
            className={classNames(
                style.item,
                isChecked && style.active,
                direction === 'vertical' && 'w-full',
                className
            )}
            onClick={() => onChangeRadio(value)}
        >
            <div className='flex items-center px-4 py-2'>
                <div className='flex items-center h-full'>
                    <div className={style.radio}></div>
                </div>
                <div className='ml-2'>
                    <div className='mb-1 leading-5 text-sm font-medium text-gray-950'>{title}</div>
                    <div className='leading-[18px] text-xs font-normal text-black/45'>{description}</div>
                    {extra}
                </div>
            </div>
        </div>
    )
}
export default React.memo(RadioSimpleCard)
