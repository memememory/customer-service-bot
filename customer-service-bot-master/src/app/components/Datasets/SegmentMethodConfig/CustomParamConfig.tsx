import React, { FC, useState, useCallback, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Form, Input, Checkbox, Button, Switch, InputNumber } from '@arco-design/web-react';
import { IconQuestionCircle } from '@arco-design/web-react/icon';
import Tooltip from '@/app/components/Widget/Tooltip';

import escape from '@/utils/escape';
import unescape from '@/utils/unescape';

import { SegmentationConfig, DEFAULT_SEGMENT_CONFIG, PreProcessingRule } from '@/types/datasets';

import style from './style.module.css';

const FormItem = Form.Item;
const CheckboxGroup = Checkbox.Group;

type CustomParamConfigProps = {
    value: SegmentationConfig;
    preProcessRules: PreProcessingRule[];
    onChangePreProcessRule: (value: PreProcessingRule[]) => void;
    onChange: (value: SegmentationConfig) => void;
    onConfirmPreview: () => void;
    onResetRules: () => void;
};

const CustomParamConfig: FC<CustomParamConfigProps> = ({
    value,
    preProcessRules,
    onChangePreProcessRule,
    onChange,
    onConfirmPreview,
    onResetRules,
}) => {
    const { t } = useTranslation();
    const [segmentIdentifier, setSegmentIdentifier] = useState(DEFAULT_SEGMENT_CONFIG.delimiter)
    const handleSegmentIdentifier = useCallback((val: string) => {
        const newVal = val ? escape(val) : DEFAULT_SEGMENT_CONFIG.delimiter
        setSegmentIdentifier(newVal)
    }, [])

    const getRuleName = (key: string) => {
        if (key === 'remove_extra_spaces') return t('datasetCreation.stepTwo.removeExtraSpaces');
        if (key === 'remove_urls_emails') return t('datasetCreation.stepTwo.removeUrlEmails');
        if (key === 'remove_stopwords') return t('datasetCreation.stepTwo.removeStopwords');
    }

    const onChangeRule = (values: string[]) => {
        const checkedIdMap = values.reduce((acc, cur) => ({ ...acc, [cur]: true }), {});
        const newRules = preProcessRules.map((rule) => {
            if (!checkedIdMap[rule.id]) {
                rule.enabled = false;
            } else {
                rule.enabled = true;
            }
            return rule;
        })
        onChangePreProcessRule(newRules);
        // setRules(newRules)
    }

    const checkedRules = useMemo(() => {
        return preProcessRules.filter((rule) => rule.enabled).map((rule) => rule.id);
    }, [preProcessRules])

    return (
        <Form className="px-[60px]" style={{ width: '100%' }} autoComplete="off" layout="vertical">
            <div className='mb-5'>
                <label className='block mb-2 leading-[22px] cursor-pointer' htmlFor='segmentIdentifier'>
                    {t('datasetCreation.stepTwo.separator')}
                    <Tooltip popupContent={<div className='max-w-[200px]'>{t('datasetCreation.stepTwo.separatorTip')}</div>}>
                        <IconQuestionCircle className='w-4 h-4 ml-1 !text-gray-400 hover:!text-gray-500' />
                    </Tooltip>
                </label>
                <div className='group flex items-center h-8 px-3 rounded bg-gray-75 border border-gray-75 hover:bg-gray-150 focus-within:border-primary-600 focus-within:bg-white focus-within:hover:bg-white transition-all ease-out duration-100'>
                    <input
                        id='segmentIdentifier'
                        className='w-full h-full py-[6px] box-border bg-transparent'
                        placeholder={t('datasetCreation.stepTwo.separatorPlaceholder')}
                        value={value.delimiter}
                        onChange={(e) => onChange({
                            ...value,
                            delimiter: e.target.value
                        })}
                    />
                </div>
            </div>
            <FormItem label={t('datasetCreation.stepTwo.maxLength')}>
                <InputNumber
                    placeholder={t('datasetCreation.stepTwo.maxLength')}
                    suffix="Tokens"
                    max={8192}
                    min={128}
                    value={`${value.max_tokens}`}
                    onChange={(val) => onChange({
                        ...value,
                        max_tokens: parseInt(`${val}`.replace(/^0+/, ''), 10)
                    })}
                />
            </FormItem>
            <div className='mb-5'>
                <label className='block mb-2 leading-[22px] cursor-pointer' htmlFor='overlap'>
                    {t('datasetCreation.stepTwo.overlap')}
                    <Tooltip popupContent={<div className='max-w-[200px]'>{t('datasetCreation.stepTwo.overlapTip')}</div>}>
                        <IconQuestionCircle className='w-4 h-4 ml-1 !text-gray-400 hover:!text-gray-500' />
                    </Tooltip>
                </label>
                <InputNumber
                    id='overlap'
                    placeholder={t('datasetCreation.stepTwo.overlapPlaceholder')}
                    suffix="Tokens"
                    max={2048}
                    min={32}
                    value={`${value.chunk_overlap}`}
                    onChange={(val) => onChange({
                        ...value,
                        chunk_overlap: parseInt(`${val}`.replace(/^0+/, ''), 10)
                    })}
                />
            </div>
            <div className="text-sm text-neutral-850 cursor-default">
                {t('datasetCreation.stepTwo.rules')}
            </div>
            <FormItem>
                <div className="flex flex-col gap-1.5 mt-1.5">
                    <CheckboxGroup direction='vertical' value={checkedRules} onChange={onChangeRule}>
                        {
                            preProcessRules.map((item) => (
                                <Checkbox key={item.id} className={style.formCheckbox} checked={item.enabled} value={item.id}>{getRuleName(item.id)}</Checkbox>
                            ))
                        }
                    </CheckboxGroup>
                </div>
            </FormItem>
            <FormItem>
                <Button type="primary" htmlType="submit" onClick={onConfirmPreview}>
                    {t('datasetCreation.stepTwo.preview')}
                </Button>
                <Button type="secondary" className="ml-2" onClick={onResetRules}>
                    {t('datasetCreation.stepTwo.reset')}
                </Button>
            </FormItem>
        </Form>
    );
};

export default CustomParamConfig;
