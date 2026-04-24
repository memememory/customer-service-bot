'use client';

import { useTranslation } from 'react-i18next';
import {
    Form,
    DatePicker,
    TimePicker,
    Radio,
    Checkbox,
    Select,
    Button,
} from '@arco-design/web-react';
import { IconPlus } from '@arco-design/web-react/icon';
import TimeSlotEditor from './TimeSlotEditor';

const FormItem = Form.Item;
const Option = Select.Option;

interface StepTimeConfigProps {
    form: any;
}

const RETRY_INTERVAL_OPTIONS = [
    { value: 'none', labelKey: 'callCenter.form.none' },
    { value: '15minutes', labelKey: 'callCenter.form.15min' },
    { value: '30minutes', labelKey: 'callCenter.form.30min' },
    { value: '1hour', labelKey: 'callCenter.form.1hour' },
    { value: '2hours', labelKey: 'callCenter.form.2hours' },
    { value: 'nextday', labelKey: 'callCenter.form.nextDay' },
];

const StepTimeConfig = ({ form }: StepTimeConfigProps) => {
    const { t } = useTranslation();
    const retryStrategy = Form.useWatch('retry_strategy', form);
    console.log('[StepTimeConfig] retryStrategy:', retryStrategy);

    return (
        <Form form={form} layout="vertical">
            {/* 呼叫时间配置 */}
            <FormItem label={t('callCenter.form.callTime')}>
                <TimeSlotEditor form={form} />
            </FormItem>

            {/* 外呼日期范围 */}
            <FormItem label={t('callCenter.form.outboundDateRange')} field="outbound_date_range">
                <DatePicker.RangePicker style={{ width: '100%' }} />
            </FormItem>

            {/* 禁呼日期 */}
            <FormItem label={t('callCenter.form.forbiddenDate')}>
                <Form.List field="forbidden_dates">
                    {(fields, { add, remove }) => (
                        <div>
                            {fields.map((field, index) => (
                                <div key={field.key} className="flex items-center gap-2 mb-2">
                                    <FormItem field={`${field.field}`} noStyle>
                                        <DatePicker.RangePicker style={{ flex: 1 }} />
                                    </FormItem>
                                    <Button
                                        type="text"
                                        status="danger"
                                        size="small"
                                        onClick={() => remove(index)}
                                    >
                                        ×
                                    </Button>
                                </div>
                            ))}
                            <Button
                                type="text"
                                icon={<IconPlus />}
                                onClick={() => add()}
                                size="small"
                            >
                                {t('callCenter.form.addForbiddenDate')}
                            </Button>
                        </div>
                    )}
                </Form.List>
            </FormItem>

            {/* 预约回电截止时间 */}
            <FormItem
                label={t('callCenter.form.recallDeadline')}
                field="recall_deadline"
                initialValue="22:00:00"
                extra={<span className="text-xs text-gray-400">{t('callCenter.form.recallDeadlineTip')}</span>}
            >
                <TimePicker format="HH:mm:ss" style={{ width: 200 }} />
            </FormItem>

            {/* 重呼策略 */}
            <FormItem
                label={t('callCenter.form.retryStrategy')}
                field="retry_strategy"
                initialValue="noStrategy"
            >
                <Radio.Group>
                    <Radio value="noStrategy">{t('callCenter.form.noStrategy')}</Radio>
                    <Radio value="callEnded">{t('callCenter.form.callEnded')}</Radio>
                </Radio.Group>
            </FormItem>

            {/* 重呼策略详细配置 - 仅通话已结束时显示 */}
            {retryStrategy === 'callEnded' && (
                <>
                    <FormItem field="retry_conditions">
                        <Checkbox.Group>
                            <Checkbox value="unanswered">{t('callCenter.form.unanswered')}</Checkbox>
                            <Checkbox value="voicemail">{t('callCenter.form.voicemail')}</Checkbox>
                        </Checkbox.Group>
                    </FormItem>

                    <div className="grid grid-cols-3 gap-3">
                        <FormItem
                            label={t('callCenter.form.firstRetry')}
                            field="config.retry_config.first_retry_interval"
                        >
                            <Select placeholder={t('callCenter.form.none')}>
                                {RETRY_INTERVAL_OPTIONS.map((opt) => (
                                    <Option key={opt.value} value={opt.value}>
                                        {t(opt.labelKey)}
                                    </Option>
                                ))}
                            </Select>
                        </FormItem>
                        <FormItem
                            label={t('callCenter.form.secondRetry')}
                            field="config.retry_config.second_retry_interval"
                        >
                            <Select placeholder={t('callCenter.form.none')}>
                                {RETRY_INTERVAL_OPTIONS.map((opt) => (
                                    <Option key={opt.value} value={opt.value}>
                                        {t(opt.labelKey)}
                                    </Option>
                                ))}
                            </Select>
                        </FormItem>
                        <FormItem
                            label={t('callCenter.form.thirdRetry')}
                            field="config.retry_config.third_retry_interval"
                        >
                            <Select placeholder={t('callCenter.form.none')}>
                                {RETRY_INTERVAL_OPTIONS.map((opt) => (
                                    <Option key={opt.value} value={opt.value}>
                                        {t(opt.labelKey)}
                                    </Option>
                                ))}
                            </Select>
                        </FormItem>
                    </div>
                </>
            )}
        </Form>
    );
};

export default StepTimeConfig;
