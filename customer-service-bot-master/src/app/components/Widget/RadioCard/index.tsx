'use client';
import type { FC } from 'react';
import React from 'react';
import classNames from '@/utils/classnames';

type Props = {
    className?: string;
    icon: React.ReactNode;
    iconClassName?: string;
    title: React.ReactNode;
    description: string;
    disabled?: boolean;
    noRadio?: boolean;
    isChosen?: boolean;
    onChosen?: () => void;
    contentConfig?: React.ReactNode;
    contentConfigWrapClassName?: string;
};

const RadioCard: FC<Props> = ({
    className,
    icon,
    iconClassName = 'border border-primary-600/50 bg-sky-50',
    title,
    description,
    disabled,
    noRadio,
    isChosen,
    onChosen = () => { },
    contentConfig,
    contentConfigWrapClassName,
}) => {
    const onClickCard = () => {
        if (!disabled) {
            onChosen();
        }
    };
    return (
        <div
            className={classNames(
                'border border-components-card-option-border bg-components-card-option-bg rounded transition-all duration-300 cursor-pointer',
                isChosen && 'border-primary-600 bg-components-card-option-selected-bg shadow-sm',
                disabled ? 'cursor-not-allowed opacity-60' : 'hover:shadow-md hover:bg-white',
                className
            )}
        >
            <div className="flex px-4 py-4" onClick={onClickCard}>
                <div
                    className={classNames(
                        iconClassName,
                        'mr-3 flex w-10 h-10 shrink-0 justify-center items-center rounded'
                    )}
                >
                    {icon}
                </div>
                <div className="grow">
                    <div className="leading-5 text-sm font-medium text-neutral-850">{title}</div>
                    <div className="leading-5 text-xs font-normal text-gray-550 mt-0.5">{description}</div>
                </div>
                {!noRadio && !disabled && (
                    <div className="shrink-0 flex items-center h-8">
                        <div
                            className={classNames(
                                'w-4 h-4 border-2 border-components-radio-border bg-components-radio-bg shadow-xs rounded-full',
                                isChosen && 'border-[5px] border-components-radio-border-checked'
                            )}
                        ></div>
                    </div>
                )}
            </div>
            {((isChosen && contentConfig) || noRadio) && (
                <div className={classNames(contentConfigWrapClassName, 'p-3 border-t border-gray-200')}>
                    {contentConfig}
                </div>
            )}
        </div>
    );
};
export default React.memo(RadioCard);
