'use client';

import type { FC } from 'react';
import { Slider, Switch } from '@arco-design/web-react';
import Tooltip from '@/app/components/Widget/Tooltip';

type Props = {
    className?: string;
    id: string;
    name: string;
    noTooltip?: boolean;
    tip?: string;
    value: number;
    enable: boolean;
    step?: number;
    min?: number;
    max: number;
    inputWidth?: React.CSSProperties['width'];
    onChange: (key: string, value: number) => void;
    hasSwitch?: boolean;
    onSwitchChange?: (key: string, enable: boolean) => void;
};

const ParamItem: FC<Props> = ({
    className,
    id,
    name,
    noTooltip,
    tip,
    step = 0.1,
    min = 0,
    max,
    value,
    enable,
    inputWidth = 88,
    onChange,
    hasSwitch,
    onSwitchChange,
}) => {
    return (
        <div className={className}>
            <div className="flex items-center gap-x-1">
                {hasSwitch && (
                    <Switch
                        size="small"
                        checked={enable}
                        onChange={async (val) => {
                            onSwitchChange?.(id, val);
                        }}
                    />
                )}
                <span className="text-gray-900 text-sm leading-[18px] font-medium">{name}</span>
                {!noTooltip && <Tooltip triggerClassName="w-4 h-4 shrink-0" popupContent={<div className="w-[200px]">{tip}</div>} />}
            </div>
            <div className="mt-2">
                <Slider
                    className="w-full"
                    disabled={!enable}
                    defaultValue={value}
                    min={min}
                    max={max}
                    step={step}
                    showInput={{
                        hideControl: false,
                        style: { width: inputWidth },
                    }}
                    onChange={(value: number) => onChange(id, value)}
                />
            </div>
        </div>
    );
};
export default ParamItem;
