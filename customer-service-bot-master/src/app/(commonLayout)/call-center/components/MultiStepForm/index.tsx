'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, Steps, Button, Form, Message } from '@arco-design/web-react';
import type { CallTaskInfo, ModelService, LineQuotaInfo } from '@/types/callCenter';
import {
    createCallTask,
    updateCallTask,
    checkBotOccupied,
    getQualityModelServices,
    getSummaryModelServices,
    getGroupLineQuota,
} from '@/services/callCenter';
import { fetchAppList } from '@/services/app';
import { mergeFormSteps } from '@/utils/callCenter';
import StepBasicInfo from './StepBasicInfo';
import StepTimeConfig from './StepTimeConfig';

const Step = Steps.Step;

interface MultiStepFormProps {
    visible: boolean;
    mode: 'create' | 'edit';
    callTaskType: 'strategy' | 'task';
    initialData?: Partial<CallTaskInfo>;
    onClose: () => void;
    onSuccess: () => void;
}

const MultiStepForm = ({
    visible,
    mode,
    callTaskType,
    initialData,
    onClose,
    onSuccess,
}: MultiStepFormProps) => {
    const { t } = useTranslation();
    const [form] = Form.useForm();
    const [currentStep, setCurrentStep] = useState(0);
    const [submitting, setSubmitting] = useState(false);
    const [qualityModels, setQualityModels] = useState<ModelService[]>([]);
    const [summaryModels, setSummaryModels] = useState<ModelService[]>([]);
    const [lineQuotas, setLineQuotas] = useState<LineQuotaInfo[]>([]);
    const [appList, setAppList] = useState<any[]>([]);

    const isStrategy = callTaskType === 'strategy';

    const title = mode === 'create'
        ? isStrategy
            ? t('callCenter.strategy.create')
            : t('callCenter.task.create')
        : isStrategy
            ? t('callCenter.strategy.edit')
            : t('callCenter.strategy.edit');

    // Load dropdown data on mount
    useEffect(() => {
        if (!visible) return;

        const groupId = localStorage.getItem('group_id') || '';
        const teamId = localStorage.getItem('team_id') || '';

        getQualityModelServices()
            .then((res) => setQualityModels(res.list || []))
            .catch(() => {});

        getSummaryModelServices()
            .then((res) => setSummaryModels(res.list || []))
            .catch(() => {});

        getGroupLineQuota({ group_id: groupId, team_id: teamId })
            .then((res) => setLineQuotas(res.line_infos || []))
            .catch(() => {});

        fetchAppList({ group_id: groupId, team_id: teamId, offset: 0, limit: 100 })
            .then((res) => setAppList(res.list || []))
            .catch(() => {});
    }, [visible]);

    // Populate form when editing
    useEffect(() => {
        if (visible && initialData) {
            form.setFieldsValue(initialData);
        }
    }, [visible, initialData, form]);

    // Reset on close
    useEffect(() => {
        if (!visible) {
            form.resetFields();
            setCurrentStep(0);
        }
    }, [visible, form]);

    const handleNext = async () => {
        try {
            await form.validate();
            setCurrentStep(1);
        } catch {
            // validation errors shown by Form
        }
    };

    const handlePrev = () => {
        setCurrentStep(0);
    };

    const handleSubmit = async () => {
        try {
            await form.validate();
        } catch {
            return;
        }

        const allValues = form.getFieldsValue();
        const groupId = localStorage.getItem('group_id') || '';
        const teamId = localStorage.getItem('team_id') || '';

        // For task mode, check bot occupation before submit
        if (callTaskType === 'task' && mode === 'create') {
            try {
                const botCheck = await checkBotOccupied({ bot_id: allValues.bot_id });
                if (botCheck.is_occupied) {
                    Message.warning(t('callCenter.common.agentOccupied'));
                    return;
                }
            } catch {
                // proceed if check fails
            }
        }

        const step1Data = {
            task_name: allValues.task_name,
            bot_id: allValues.bot_id,
            task_type: allValues.task_type,
            quality_model_id: allValues.quality_model_id,
            summary_model_id: allValues.summary_model_id,
            line_config: allValues.line_config || { lines: [] },
            task_list_bucket: allValues.task_list_bucket,
            task_list_object_name: allValues.task_list_object_name,
            task_list_name: allValues.task_list_name,
        };

        const step2Data = {
            config: allValues.config,
            outbound_time_config: allValues.outbound_time_config,
            forbidden_time_config: allValues.forbidden_time_config,
        };

        const merged = mergeFormSteps(step1Data, step2Data);

        setSubmitting(true);
        try {
            if (mode === 'create') {
                await createCallTask({
                    ...merged,
                    team_id: teamId,
                    group_id: groupId,
                    call_task_type: callTaskType,
                } as any);
                Message.success(t('callCenter.messages.createSuccess'));
            } else {
                await updateCallTask({
                    id: initialData?.id || '',
                    ...merged,
                } as any);
                Message.success(t('callCenter.messages.updateSuccess'));
            }
            onSuccess();
            onClose();
        } catch {
            Message.error(t('callCenter.common.error'));
        } finally {
            setSubmitting(false);
        }
    };

    const renderFooter = () => {
        if (currentStep === 0) {
            return (
                <div className="flex justify-end">
                    <Button type="primary" onClick={handleNext}>
                        {t('callCenter.form.nextStep')}
                    </Button>
                </div>
            );
        }
        return (
            <div className="flex justify-between">
                <Button onClick={handlePrev}>{t('callCenter.form.prevStep')}</Button>
                <Button type="primary" loading={submitting} onClick={handleSubmit}>
                    {t('callCenter.form.save')}
                </Button>
            </div>
        );
    };

    return (
        <Modal
            visible={visible}
            title={title}
            onCancel={onClose}
            footer={null}
            style={{ width: 680 }}
            unmountOnExit
        >
            <Steps current={currentStep} className="mb-6">
                <Step title={t('callCenter.form.stepBasicInfo')} />
                <Step title={t('callCenter.form.stepTimeConfig')} />
            </Steps>

            <div style={{ display: currentStep === 0 ? 'block' : 'none' }}>
                <StepBasicInfo
                    callTaskType={callTaskType}
                    form={form}
                    qualityModels={qualityModels}
                    summaryModels={summaryModels}
                    lineQuotas={lineQuotas}
                    appList={appList}
                />
            </div>

            <div style={{ display: currentStep === 1 ? 'block' : 'none' }}>
                <StepTimeConfig form={form} />
            </div>

            {renderFooter()}
        </Modal>
    );
};

export default MultiStepForm;
