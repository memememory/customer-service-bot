'use client';

import type { FC } from 'react';
import React, { useEffect, useState } from 'react';
import { Combobox } from '@headlessui/react';
import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/20/solid';
import classNames from '@/utils/classnames';
import { SelectOption, ISelectProps } from './type';

const LiteSelect: FC<ISelectProps> = ({
    className,
    options = [],
    defaultValue = 1,
    disabled = false,
    onSelect,
    allowSearch = true,
    bgClassName = 'bg-gray-100',
    overlayClassName,
    optionClassName,
}) => {
    const [query, setQuery] = useState('');
    const [open, setOpen] = useState(false);

    const [selectedItem, setSelectedItem] = useState<SelectOption | null>(null);
    useEffect(() => {
        let defaultSelect = null;
        const existed = options.find((item: SelectOption) => item.value === defaultValue);
        if (existed) defaultSelect = existed;

        setSelectedItem(defaultSelect);
    }, [defaultValue]);

    const filteredItems: SelectOption[] =
        query === ''
            ? options
            : options.filter((item) => {
                  return item.name.toLowerCase().includes(query.toLowerCase());
              });

    return (
        <Combobox
            as="div"
            disabled={disabled}
            value={selectedItem}
            className={className}
            onChange={(value: SelectOption) => {
                if (!disabled) {
                    setSelectedItem(value);
                    setOpen(false);
                    onSelect(value);
                }
            }}
        >
            <div className={classNames('relative')}>
                <div className="group text-gray-800">
                    {allowSearch ? (
                        <Combobox.Input
                            className={`w-full rounded-lg border-0 ${bgClassName} py-1.5 pl-3 pr-10 shadow-sm sm:text-sm sm:leading-6 focus-visible:outline-none focus-visible:bg-gray-200 group-hover:bg-gray-200 ${
                                disabled ? 'cursor-not-allowed' : 'cursor-pointer'
                            }`}
                            onChange={(event) => {
                                if (!disabled) setQuery(event.target.value);
                            }}
                            displayValue={(item: SelectOption) => item?.name}
                        />
                    ) : (
                        <Combobox.Button
                            onClick={() => {
                                if (!disabled) setOpen(!open);
                            }}
                            className={classNames(
                                optionClassName,
                                `flex items-center h-9 w-full rounded-lg border-0 ${bgClassName} py-1.5 pl-3 pr-10 shadow-sm sm:text-sm sm:leading-6 focus-visible:outline-none focus-visible:bg-gray-200 group-hover:bg-gray-200`
                            )}
                        >
                            <div className="w-0 grow text-left truncate" title={selectedItem?.name}>
                                {selectedItem?.name}
                            </div>
                        </Combobox.Button>
                    )}
                    <Combobox.Button
                        className="absolute inset-y-0 right-0 flex items-center rounded-r-md px-2 focus:outline-none group-hover:bg-gray-200"
                        onClick={() => {
                            if (!disabled) setOpen(!open);
                        }}
                    >
                        {open ? <ChevronUpIcon className="h-5 w-5" /> : <ChevronDownIcon className="h-5 w-5" />}
                    </Combobox.Button>
                </div>

                {filteredItems.length > 0 && (
                    <Combobox.Options
                        className={`absolute z-10 mt-1 px-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg border-gray-200 border-[0.5px] focus:outline-none sm:text-sm ${overlayClassName}`}
                    >
                        {filteredItems.map((item: SelectOption) => (
                            <Combobox.Option
                                key={item.value}
                                value={item}
                                className={({ active }: { active: boolean }) =>
                                    classNames(
                                        optionClassName,
                                        'relative cursor-default select-none py-2 pl-3 pr-9 rounded-lg hover:bg-gray-100 text-gray-700',
                                        active ? 'bg-gray-100' : ''
                                    )
                                }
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
                            </Combobox.Option>
                        ))}
                    </Combobox.Options>
                )}
            </div>
        </Combobox>
    );
};

export default React.memo(LiteSelect);
