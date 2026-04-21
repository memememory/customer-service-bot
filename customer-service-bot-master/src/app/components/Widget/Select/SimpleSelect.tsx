'use client';

import type { FC } from 'react';
import React, { Fragment, useEffect, useState } from 'react';
import { Listbox, Transition } from '@headlessui/react';
import { CheckIcon, ChevronDownIcon, XMarkIcon } from '@heroicons/react/20/solid';
import { useTranslation } from 'react-i18next';
import classNames from '@/utils/classnames';
import { SelectOption, ISelectProps } from './type';

const Select: FC<ISelectProps> = ({ className, wrapperClassName = '', options = [], defaultValue = 1, disabled = false, onSelect, placeholder }) => {
    const { t } = useTranslation();
    const localPlaceholder = placeholder || t('common.placeholder.select');

    const [selectedItem, setSelectedItem] = useState<SelectOption | null>(null);
    useEffect(() => {
        let defaultSelect = null;
        const existed = options.find((item: SelectOption) => item.value === defaultValue);
        if (existed) defaultSelect = existed;

        setSelectedItem(defaultSelect);
    }, [defaultValue]);

    return (
        <Listbox
            value={selectedItem}
            onChange={(value: SelectOption) => {
                if (!disabled) {
                    setSelectedItem(value);
                    onSelect(value);
                }
            }}
        >
            <div className={`relative h-9 ${wrapperClassName}`}>
                <Listbox.Button
                    className={classNames(
                        'w-full h-full rounded-lg border-0 bg-gray-100 py-1.5 pl-3 pr-10 sm:text-sm sm:leading-6 focus-visible:outline-none focus-visible:bg-gray-200 group-hover:bg-gray-200',
                        disabled ? 'cursor-not-allowed' : 'cursor-pointer',
                        className
                    )}
                >
                    <span className={classNames('block truncate text-left', !selectedItem?.name && 'text-gray-400')}>
                        {selectedItem?.name ?? localPlaceholder}
                    </span>
                    <span className="absolute inset-y-0 right-0 flex items-center pr-2">
                        {selectedItem ? (
                            <XMarkIcon
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedItem(null);
                                    onSelect({ name: '', value: '' });
                                }}
                                className="h-5 w-5 text-gray-400 cursor-pointer"
                                aria-hidden="false"
                            />
                        ) : (
                            <ChevronDownIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
                        )}
                    </span>
                </Listbox.Button>
                {!disabled && (
                    <Transition as={Fragment} leave="transition ease-in duration-100" leaveFrom="opacity-100" leaveTo="opacity-0">
                        <Listbox.Options className="absolute z-[1000] mt-1 px-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg border-gray-200 border-[0.5px] focus:outline-none sm:text-sm">
                            {options.map((item: SelectOption) => (
                                <Listbox.Option
                                    key={item.value}
                                    className={({ active }) =>
                                        `relative cursor-pointer select-none py-2 pl-3 pr-9 rounded-lg hover:bg-gray-100 text-gray-700 ${
                                            active ? 'bg-gray-100' : ''
                                        }`
                                    }
                                    value={item}
                                    disabled={disabled}
                                >
                                    {({ /* active, */ selected }) => (
                                        <>
                                            <span className={classNames('block', selected && 'font-normal')}>{item.name}</span>
                                            {selected && (
                                                <span className={classNames('absolute inset-y-0 right-0 flex items-center pr-4 text-gray-700')}>
                                                    <CheckIcon className="h-5 w-5" aria-hidden="true" />
                                                </span>
                                            )}
                                        </>
                                    )}
                                </Listbox.Option>
                            ))}
                        </Listbox.Options>
                    </Transition>
                )}
            </div>
        </Listbox>
    );
};

export default React.memo(Select);
