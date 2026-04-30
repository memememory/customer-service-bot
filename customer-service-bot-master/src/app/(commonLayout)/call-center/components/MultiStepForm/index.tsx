'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, Steps, Button, Form, Message, Spin } from '@arco-design/web-react';
import type { CallTaskInfo, ModelService, LineQuotaInfo } from '@/types/callCenter';
import {
    createCallTask,
    updateCallTask,
    checkBotOccupied,
    getCallTaskDetail,
    getQualityModelServices,
    getSummaryModelServices,
    getGroupLineQuota,
} from '@/services/callCenter';
import { fetchAppList } from '@/services/app';
import StepBasicInfo from './StepBasicInfo';
import StepTimeConfig from './StepTimeConfig';

const Step = Steps.Step;
const WEEKDAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

/**
 * 表单数据 → API 请求体
 * 
 * 表单字段名:
 *   call_time_natural.{weekday}.start_time/end_time  (TimePicker, dayjs对象)
 *   outbound_date_range  (DatePicker.RangePicker, dayjs数组)
 *   forbidden_dates  (Form.List of DatePicker.RangePicker)
 *   retry_strategy  ('noStrategy' | 'callEnded')
 *   config.retry_config.first/second/third_retry_interval  ('none' | '15minutes' | ...)
 * 
 * API 字段名:
 *   outbound_time_config: { time_slots: [{date, start_time, end_time}], call_time_config: string }
 *   forbidden_time_config: { time_slots: [{date, start_time, end_time}] }
 *   config: { retry_config: { first/second/third_retry_interval: string } }
 */
function formToApiParams(formValues: Record<string, any>): Record<string, any> {
    const apiData: Record<string, any> = {
        task_name: formValues.task_name,
        bot_id: formValues.bot_id,
        task_type: formValues.task_type,
        quality_model_id: formValues.quality_model_id,
        summary_model_id: formValues.summary_model_id,
        line_config: formValues.line_config || { lines: [] },
        task_list_bucket: formValues.task_list_bucket,
        task_list_object_name: formValues.task_list_object_name,
        task_list_name: formValues.task_list_name,
    };

    // === 呼叫时间 → outbound_time_config ===
    const timeSlots: any[] = [];
    const natural = formValues.call_time_natural;
    const workday = formValues.call_time_workday;
    // 判断哪个 Tab 有实际数据
    const hasNaturalData = natural && Object.values(natural).some((v: any) => v?.start_time || v?.end_time);
    const hasWorkdayData = workday && Object.values(workday).some((v: any) => v?.start_time || v?.end_time);
    const timeSource = hasNaturalData ? natural : hasWorkdayData ? workday : null;
    if (timeSource) {
        console.log('[formToApiParams] timeSource:', JSON.stringify(timeSource, null, 2));
        Object.entries(timeSource).forEach(([dayKey, val]: [string, any]) => {
            if (!val) return;
            const st = val.start_time;
            const et = val.end_time;
            if (!st || !et) return;
            // dayjs对象 → 字符串
            const startStr = typeof st === 'string' ? st : (st.format ? st.format('HH:mm') : '');
            const endStr = typeof et === 'string' ? et : (et.format ? et.format('HH:mm') : '');
            if (startStr && endStr) {
                timeSlots.push({ date: dayKey, start_time: startStr, end_time: endStr });
            }
        });
    }

    // 外呼日期范围 → call_time_config
    const dateRange = formValues.outbound_date_range;
    let callTimeConfig = '';
    if (dateRange && dateRange[0] && dateRange[1]) {
        const d0 = typeof dateRange[0] === 'string' ? dateRange[0] : (dateRange[0].format ? dateRange[0].format('YYYY-MM-DD') : '');
        const d1 = typeof dateRange[1] === 'string' ? dateRange[1] : (dateRange[1].format ? dateRange[1].format('YYYY-MM-DD') : '');
        callTimeConfig = `${d0} ~ ${d1}`;
    }

    if (timeSlots.length > 0 || callTimeConfig) {
        apiData.outbound_time_config = { time_slots: timeSlots, call_time_config: callTimeConfig };
    }

    // === 禁呼日期 → forbidden_time_config ===
    const forbiddenDates = formValues.forbidden_dates;
    if (Array.isArray(forbiddenDates) && forbiddenDates.length > 0) {
        const forbiddenSlots = forbiddenDates.filter(Boolean).map((item: any) => {
            if (Array.isArray(item) && item.length >= 2) {
                const s = typeof item[0] === 'string' ? item[0] : (item[0]?.format ? item[0].format('YYYY-MM-DD') : '');
                const e = typeof item[1] === 'string' ? item[1] : (item[1]?.format ? item[1].format('YYYY-MM-DD') : '');
                return { date: '', start_time: s, end_time: e };
            }
            return null;
        }).filter(Boolean);
        if (forbiddenSlots.length > 0) {
            apiData.forbidden_time_config = { time_slots: forbiddenSlots };
        }
    }

    // === 重呼策略 → config.retry_config ===
    const rc = formValues.config?.retry_config;
    if (rc) {
        apiData.config = {
            retry_config: {
                first_retry_interval: rc.first_retry_interval === 'none' ? '' : (rc.first_retry_interval || ''),
                second_retry_interval: rc.second_retry_interval === 'none' ? '' : (rc.second_retry_interval || ''),
                third_retry_interval: rc.third_retry_interval === 'none' ? '' : (rc.third_retry_interval || ''),
            },
        };
    }

    return apiData;
}

/**
 * API 响应 → 表单字段值
 */
function apiToFormValues(detail: CallTaskInfo): Record<string, any> {
    const formValues: Record<string, any> = {
        task_name: detail.task_name,
        bot_id: detail.bot_id,
        task_type: detail.task_type,
        quality_model_id: detail.quality_model_id,
        summary_model_id: detail.summary_model_id,
        line_config: detail.line_config,
        task_list_name: detail.task_list_name,
    };

    // === outbound_time_config → call_time_natural + outbound_date_range ===
    if (detail.outbound_time_config) {
        const otc = detail.outbound_time_config;

        // time_slots → call_time_natural + call_time_workday
        if (otc.time_slots && otc.time_slots.length > 0) {
            const natural: Record<string, any> = {};
            WEEKDAYS.forEach(d => { natural[d] = {}; });
            otc.time_slots.forEach(slot => {
                const key = slot.date || '';
                if (WEEKDAYS.includes(key)) {
                    natural[key] = { start_time: slot.start_time, end_time: slot.end_time };
                }
            });
            formValues.call_time_natural = natural;

            // 同时生成工作日/非工作日数据：取周一作为工作日，周六作为节假日
            const workdaySlot = natural.monday?.start_time ? natural.monday : Object.values(natural).find((v: any) => v?.start_time);
            const holidaySlot = natural.saturday?.start_time ? natural.saturday : natural.sunday?.start_time ? natural.sunday : {};
            formValues.call_time_workday = {
                workday: workdaySlot || {},
                holiday: holidaySlot || {},
            };
        }

        // call_time_config → outbound_date_range
        if (otc.call_time_config) {
            const parts = otc.call_time_config.split(' ~ ');
            if (parts.length === 2 && parts[0].trim() && parts[1].trim()) {
                formValues.outbound_date_range = [parts[0].trim(), parts[1].trim()];
            }
        }
    }

    // === forbidden_time_config → forbidden_dates ===
    if (detail.forbidden_time_config?.time_slots && detail.forbidden_time_config.time_slots.length > 0) {
        formValues.forbidden_dates = detail.forbidden_time_config.time_slots.map(slot => [
            slot.start_time || '', slot.end_time || '',
        ]);
    }

    // === config.retry_config → retry_strategy + config ===
    if (detail.config?.retry_config) {
        const rc = detail.config.retry_config;
        const hasRetry = rc.first_retry_interval || rc.second_retry_interval || rc.third_retry_interval;
        formValues.retry_strategy = hasRetry ? 'callEnded' : 'noStrategy';
        formValues.config = {
            retry_config: {
                first_retry_interval: rc.first_retry_interval || 'none',
                second_retry_interval: rc.second_retry_interval || 'none',
                third_retry_interval: rc.third_retry_interval || 'none',
            },
        };
    } else {
        formValues.retry_strategy = 'noStrategy';
    }

    return formValues;
}

interface MultiStepFormProps {
    visible: boolean;
    mode: 'create' | 'edit';
    callTaskType: 'strategy' | 'task';
    initialData?: Partial<CallTaskInfo>;
    onClose: () => void;
    onSuccess: () => void;
}

const MultiStepForm = ({ visible, mode, callTaskType, initialData, onClose, onSuccess }: MultiStepFormProps) => {
    const { t } = useTranslation();
    const [form] = Form.useForm();
    const [currentStep, setCurrentStep] = useState(0);
    const [submitting, setSubmitting] = useState(false);
    const [detailLoading, setDetailLoading] = useState(false);
    const [formVersion, setFormVersion] = useState(0);
    const [qualityModels, setQualityModels] = useState<ModelService[]>([]);
    const [summaryModels, setSummaryModels] = useState<ModelService[]>([]);
    const [lineQuotas, setLineQuotas] = useState<LineQuotaInfo[]>([]);
    const [appList, setAppList] = useState<any[]>([]);

    const isStrategy = callTaskType === 'strategy';
    const title = mode === 'create'
        ? isStrategy ? t('callCenter.strategy.create') : t('callCenter.task.create')
        : isStrategy ? t('callCenter.strategy.edit') : t('callCenter.strategy.edit');

    // 下拉数据各自独立加载
    useEffect(() => {
        if (!visible) return;
        const gid = localStorage.getItem('group_id') || '';
        const tid = localStorage.getItem('team_id') || '';
        getQualityModelServices().then(r => setQualityModels(r.list || [])).catch(() => {});
        getSummaryModelServices().then(r => setSummaryModels(r.list || [])).catch(() => {});
        getGroupLineQuota({ group_id: gid, team_id: tid }).then(r => setLineQuotas(r.line_infos || [])).catch(() => {});
        fetchAppList({ group_id: gid, team_id: tid, offset: 0, limit: 100 }).then(r => setAppList(r.list || [])).catch(() => {});
    }, [visible]);

    // 编辑：弹窗打开后请求详情 → apiToFormValues → setFieldsValue
    useEffect(() => {
        if (!visible || mode !== 'edit' || !initialData?.id) return;
        setDetailLoading(true);
        getCallTaskDetail({ id: initialData.id })
            .then((detail) => {
                const formValues = apiToFormValues(detail);
                console.log('[MultiStepForm] API详情:', JSON.stringify(detail, null, 2));
                console.log('[MultiStepForm] 转换后表单值:', JSON.stringify(formValues, null, 2));
                form.setFieldsValue(formValues);
                setFormVersion(v => v + 1);
            })
            .catch(() => Message.error(t('callCenter.common.error')))
            .finally(() => setDetailLoading(false));
    }, [visible, mode, initialData?.id, form, t]);

    // 关闭重置
    useEffect(() => {
        if (!visible) { form.resetFields(); setCurrentStep(0); }
    }, [visible, form]);

    const handleNext = async () => {
        try { await form.validate(); setCurrentStep(1); } catch {}
    };

    const handleSubmit = async () => {
        try { await form.validate(); } catch { return; }

        const allValues = form.getFieldsValue();
        const gid = localStorage.getItem('group_id') || '';
        const tid = localStorage.getItem('team_id') || '';

        // Agent 占用检查（仅任务创建时）
        if (callTaskType === 'task' && mode === 'create') {
            try {
                const check = await checkBotOccupied({ bot_id: allValues.bot_id });
                if (check.is_occupied) { Message.warning(t('callCenter.common.agentOccupied')); return; }
            } catch {}
        }

        // 表单 → API 参数
        const apiParams = formToApiParams(allValues);
        console.log('[MultiStepForm] 提交API参数:', JSON.stringify(apiParams, null, 2));

        setSubmitting(true);
        try {
            if (mode === 'create') {
                await createCallTask({ ...apiParams, team_id: tid, group_id: gid, call_task_type: callTaskType } as any);
                Message.success(t('callCenter.messages.createSuccess'));
            } else {
                await updateCallTask({ id: initialData?.id || '', ...apiParams } as any);
                Message.success(t('callCenter.messages.updateSuccess'));
            }
            onSuccess(); onClose();
        } catch { Message.error(t('callCenter.common.error')); }
        finally { setSubmitting(false); }
    };

    return (
        <Modal visible={visible} title={title} onCancel={onClose} footer={null} style={{ width: 680 }} unmountOnExit>
            <Spin loading={detailLoading} style={{ display: 'block' }}>
                <Steps current={currentStep + 1} className="mb-6">
                    <Step title={t('callCenter.form.stepBasicInfo')} />
                    <Step title={t('callCenter.form.stepTimeConfig')} />
                </Steps>
                <div style={{ display: currentStep === 0 ? 'block' : 'none' }}>
                    <StepBasicInfo callTaskType={callTaskType} form={form} qualityModels={qualityModels} summaryModels={summaryModels} lineQuotas={lineQuotas} appList={appList} />
                </div>
                <div style={{ display: currentStep === 1 ? 'block' : 'none' }}>
                    <StepTimeConfig form={form} key={formVersion} />
                </div>
                <div className="flex justify-end gap-2 mt-4">
                    {currentStep === 1 && <Button onClick={() => setCurrentStep(0)}>{t('callCenter.form.prevStep')}</Button>}
                    {currentStep === 0
                        ? <Button type="primary" onClick={handleNext}>{t('callCenter.form.nextStep')}</Button>
                        : <Button type="primary" loading={submitting} onClick={handleSubmit}>{t('callCenter.form.save')}</Button>}
                </div>
            </Spin>
        </Modal>
    );
};

export default MultiStepForm;
