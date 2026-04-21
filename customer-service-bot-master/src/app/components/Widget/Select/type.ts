export type SelectOption = {
    value: number | string;
    name: string;
};

export type ISelectProps = {
    className?: string;
    wrapperClassName?: string;
    options?: SelectOption[];
    defaultValue?: number | string;
    disabled?: boolean;
    onSelect: (value: SelectOption) => void;
    allowSearch?: boolean;
    bgClassName?: string;
    placeholder?: string;
    overlayClassName?: string;
    optionClassName?: string;
};

export type Item = {
    value: number | string;
    name: string;
};
