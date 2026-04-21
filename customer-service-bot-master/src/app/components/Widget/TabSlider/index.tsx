import type { FC } from 'react'
import classNames from '@/utils/classnames';

type Option = {
    value: string
    text: string
    icon?: React.ReactNode
}

type TabSliderProps = {
    className?: string
    active: string
    onChange: (v: string) => void
    options: Option[]
}
const TabSlider: FC<TabSliderProps> = ({
    className,
    active,
    onChange,
    options,
}) => {
    return (
        <div className={classNames(className, 'relative flex')}>
            {options.map(option => (
                <div
                    key={option.value}
                    onClick={() => onChange(option.value)}
                    className={classNames(
                        'flex items-center h-[32px] mr-3 px-4 py-[5px] rounded-full border-none font-medium text-neutral-850 text-sm leading-[22px] cursor-pointer hover:bg-zinc-150',
                        active === option.value && 'bg-zinc-150 shadow-xs text-primary-600',
                    )}
                >
                    {option.icon}
                    {option.text}
                </div>
            ))}
        </div>
    )
}

export default TabSlider;
