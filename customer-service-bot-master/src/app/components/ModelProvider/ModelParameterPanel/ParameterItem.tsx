import type { FC } from 'react';
import { useEffect, useRef, useState } from 'react';
import { Switch, Slider } from '@arco-design/web-react';
import { useLanguage } from '@/context/i18n';
import { isNullOrUndefined } from '@/utils';
import classNames from '@/utils/classnames';

import { ModelParameterRule } from '@/types/model';

export type ParameterValue = number | string | string[] | boolean | undefined;

type ParameterItemProps = {
    parameterRule: ModelParameterRule;
    value?: ParameterValue;
    onChange?: (value: ParameterValue) => void;
    className?: string;
    onSwitch?: (checked: boolean, assignValue: ParameterValue) => void;
    isInWorkflow?: boolean;
};
const ParameterItem: FC<ParameterItemProps> = ({ parameterRule, value, onChange, className, onSwitch, isInWorkflow }) => {
    const language = useLanguage();
    const [localValue, setLocalValue] = useState(value);

    const getDefaultValue = () => {
        let defaultValue: ParameterValue;

        if (parameterRule.type === 'int' || parameterRule.type === 'float') {
            defaultValue = isNullOrUndefined(parameterRule.default) ? parameterRule.min || 0 : parameterRule.default;
        } else if (parameterRule.type === 'string' || parameterRule.type === 'text') {
            defaultValue = parameterRule.options?.length ? parameterRule.default || '' : parameterRule.default || '';
        } else if (parameterRule.type === 'boolean') {
            defaultValue = !isNullOrUndefined(parameterRule.default) ? parameterRule.default : false;
        } else if (parameterRule.type === 'tag') {
            defaultValue = !isNullOrUndefined(parameterRule.default) ? parameterRule.default : [];
        }
        return defaultValue;
    };
    const renderValue = value ?? localValue ?? getDefaultValue();

    const handleSwitch = (checked: boolean) => {
        if (onSwitch) {
            const assignValue: ParameterValue = localValue || getDefaultValue();

            onSwitch(checked, assignValue);
        }
    };

    const onChangeSlider = (value: number) => {
        setLocalValue(value);

        if (onChange && (parameterRule.name === 'stop' || !isNullOrUndefined(value) || parameterRule.required)) {
            onChange(value);
        }
    };

    const renderInput = () => {
        const numberInputWithSlide =
            (parameterRule.type === 'int' || parameterRule.type === 'float') &&
            !isNullOrUndefined(parameterRule.min) &&
            !isNullOrUndefined(parameterRule.max);

        if (parameterRule.type === 'int' || parameterRule.type === 'float') {
            let step = 1;
            // if (parameterRule.max) {
            //     if (parameterRule.max < 100) {
            //         step = 1;
            //     } else if (parameterRule.max < 1000) {
            //         step = 10;
            //     } else if (parameterRule.max < 10000) {
            //         step = 100;
            //     }
            // }

            if (parameterRule.type === 'float') {
                step = 0.01;
            }
            return (
                numberInputWithSlide && (
                    <Slider
                        className={'parameterRule'}
                        defaultValue={renderValue as number}
                        showInput={{
                            style: { width: 70, borderRadius: 10 },
                        }}
                        style={{ width: 250 }}
                        step={step}
                        max={parameterRule.max}
                        min={parameterRule.min}
                        onChange={onChangeSlider}
                    />
                )
            );
        }

        return null;
    };

    return (
        <div className={classNames('flex items-center justify-between', className)}>
            <div className="flex items-center justify-between">
                <div className="w-[130px] shrink-0 flex items-center justify-between mr-2">
                    <div
                        className="mr-1 text-[13px] font-medium text-gray-700 truncate"
                        title={parameterRule.labels[language] || parameterRule.labels.en_US}
                    >
                        {parameterRule.labels[language] || parameterRule.labels.en_US}
                    </div>
                    <Switch className="mx-2" defaultChecked={!isNullOrUndefined(value)} onChange={handleSwitch} size="small" />
                </div>
                {parameterRule.type === 'tag' && (
                    <div className={classNames(!isInWorkflow && 'w-[200px]', 'text-gray-400 text-xs font-normal')}>
                        {parameterRule?.tagPlaceholder?.[language]}
                    </div>
                )}
            </div>
            {renderInput()}
        </div>
    );
};

export default ParameterItem;
