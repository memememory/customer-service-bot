import type { ReactElement } from 'react'
import RadioGroupContext from './GroupContext';
import classNames from '@/utils/classnames';

export type TRadioGroupProps = {
    className?: string;
    children?: ReactElement | ReactElement[];
    direction?: 'vertical' | 'horizontal';
    value?: string | number;
    onChange?: (value: any) => void;
}

export default function RadioGroup({ className = '', children, direction = 'horizontal', value, onChange }: TRadioGroupProps): JSX.Element {
    const onRadioChange = (value: any) => {
        onChange?.(value)
    }
    return (
        <div className={classNames(
            'flex items-center',
            direction === 'vertical' ? 'flex-col gap-y-4' : 'flex-row gap-x-4',
            className
        )}>
            <RadioGroupContext.Provider value={{ value, onChange: onRadioChange, direction }}>
                {children}
            </RadioGroupContext.Provider>
        </div>
    )
}
