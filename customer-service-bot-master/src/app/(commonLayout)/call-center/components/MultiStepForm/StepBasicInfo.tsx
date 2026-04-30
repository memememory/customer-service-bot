'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    Form,
    Input,
    Select,
    Radio,
    Upload,
    Collapse,
    Button,
    Message,
    InputNumber,
} from '@arco-design/web-react';
import { IconPlus, IconDownload } from '@arco-design/web-react/icon';
import type { ModelService, LineQuotaInfo } from '@/types/callCenter';
import { uploadTaskList, downloadTemplate } from '@/services/callCenter';

const FormItem = Form.Item;
const Option = Select.Option;
const CollapseItem = Collapse.Item;

interface StepBasicInfoProps {
    callTaskType: 'strategy' | 'task';
    form: any;
    qualityModels: ModelService[];
    summaryModels: ModelService[];
    lineQuotas: LineQuotaInfo[];
    appList: any[];
}

const StepBasicInfo = ({
    callTaskType,
    form,
    qualityModels,
    summaryModels,
    lineQuotas,
    appList,
}: StepBasicInfoProps) => {
    const { t } = useTranslation();
    const [uploading, setUploading] = useState(false);

    const isStrategy = callTaskType === 'strategy';
    const nameLabel = isStrategy
        ? t('callCenter.form.strategyName')
        : t('callCenter.form.taskName');
    const namePlaceholder = isStrategy
        ? t('callCenter.form.strategyNamePlaceholder')
        : t('callCenter.form.taskNamePlaceholder');

    const handleUpload = async (file: File) => {
        if (file.size > 10 * 1024 * 1024) {
            Message.error(t('callCenter.form.uploadAreaTip'));
            return;
        }
        setUploading(true);
        try {
            const formData = new FormData();
            formData.append('task_list_file', file);
            const res = await uploadTaskList(formData);
            form.setFieldsValue({
                task_list_bucket: res.task_list_bucket,
                task_list_object_name: res.task_list_object_name,
                task_list_name: res.task_list_name,
            });
            Message.success(t('callCenter.common.success'));
        } catch {
            Message.error(t('callCenter.common.error'));
        } finally {
            setUploading(false);
        }
    };

    const handleDownloadTemplate = async () => {
        const botId = form.getFieldValue('bot_id');
        if (!botId) {
            Message.warning(t('callCenter.form.agentSelectPlaceholder'));
            return;
        }
        try {
            const res = await downloadTemplate({ bot_id: botId });
            const blob = new Blob([res as any]);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'template.xlsx';
            a.click();
            window.URL.revokeObjectURL(url);
        } catch {
            Message.error(t('callCenter.common.error'));
        }
    };

    return (
        <Form form={form} layout="vertical">
            {/* 策略/任务名称 */}
            <FormItem
                label={nameLabel}
                field="task_name"
                rules={[{ required: true, message: t('callCenter.form.required', { field: nameLabel }) }]}
            >
                <Input placeholder={namePlaceholder} />
            </FormItem>

            {/* Agent 选择 */}
            <FormItem
                label={t('callCenter.form.agentSelect')}
                field="bot_id"
                rules={[{ required: true, message: t('callCenter.form.required', { field: t('callCenter.form.agentSelect') }) }]}
            >
                <Select placeholder={t('callCenter.form.agentSelectPlaceholder')}>
                    {appList.map((app) => (
                        <Option key={app.id} value={app.id}>
                            {app.name}
                        </Option>
                    ))}
                </Select>
            </FormItem>

            {/* 呼叫类型 */}
            <FormItem
                label={t('callCenter.form.callType')}
                field="task_type"
                rules={[{ required: true, message: t('callCenter.form.required', { field: t('callCenter.form.callType') }) }]}
                initialValue="outbound"
            >
                <Radio.Group>
                    <Radio value="outbound">{t('callCenter.form.outbound')}</Radio>
                    {/* <Radio value="inbound">{t('callCenter.form.inbound')}</Radio> */}
                </Radio.Group>
            </FormItem>

            {/* 任务名单 - 仅任务模式 */}
            {!isStrategy && (
                <FormItem label={t('callCenter.form.taskList')} field="task_list_name">
                    <Upload
                        drag
                        accept=".xlsx,.csv"
                        autoUpload={false}
                        limit={1}
                        onChange={(fileList) => {
                            const file = fileList[fileList.length - 1];
                            if (file?.originFile) {
                                handleUpload(file.originFile);
                            }
                        }}
                        tip={t('callCenter.form.uploadAreaTip')}
                    >
                        <div className="text-center py-4">
                            <IconPlus className="text-2xl text-gray-400 mb-2" />
                            <div className="text-sm text-gray-500">{t('callCenter.form.uploadArea')}</div>
                        </div>
                    </Upload>
                    <a
                        className="text-sm text-blue-500 cursor-pointer mt-1 inline-block"
                        onClick={handleDownloadTemplate}
                    >
                        {t('callCenter.form.downloadTemplate')}
                    </a>
                </FormItem>
            )}

            {/* AI 质检 */}
            <FormItem label={t('callCenter.form.qualityModel')} field="quality_model_id">
                <Select placeholder={t('callCenter.form.qualityModelPlaceholder')} allowClear>
                    {qualityModels.map((m) => (
                        <Option key={m.tenant_id} value={m.tenant_id}>
                            {m.tenant_name}
                        </Option>
                    ))}
                </Select>
            </FormItem>

            {/* AI 摘要 */}
            <FormItem label={t('callCenter.form.summaryModel')} field="summary_model_id">
                <Select placeholder={t('callCenter.form.summaryModelPlaceholder')} allowClear>
                    {summaryModels.map((m) => (
                        <Option key={m.tenant_id} value={m.tenant_id}>
                            {m.tenant_name}
                        </Option>
                    ))}
                </Select>
            </FormItem>

            {/* 线路配置 */}
            <FormItem label={t('callCenter.form.lineConfig')}>
                <Form.List field="line_config.lines">
                    {(fields, { add, remove }) => (
                        <div>
                            {fields.map((field, index) => (
                                <div key={field.key} className="flex items-center gap-2 mb-2">
                                    <FormItem
                                        field={`${field.field}.line_id`}
                                        noStyle
                                    >
                                        <Select
                                            placeholder={t('callCenter.form.maxConcurrency')}
                                            style={{ width: 200 }}
                                        >
                                            {lineQuotas.map((lq) => (
                                                <Option key={lq.name} value={lq.name}>
                                                    {lq.name} (max: {lq.quota})
                                                </Option>
                                            ))}
                                        </Select>
                                    </FormItem>
                                    <FormItem field={`${field.field}.quota`} noStyle>
                                        <InputNumber
                                            placeholder={t('callCenter.form.concurrency')}
                                            min={1}
                                            style={{ width: 120 }}
                                        />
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
                                type="dashed"
                                icon={<IconPlus />}
                                onClick={() => add({ line_id: '', quota: 1 })}
                                long
                            >
                                {t('callCenter.form.addLine')}
                            </Button>
                        </div>
                    )}
                </Form.List>
            </FormItem>

            {/* 协同机达 - 仅策略模式 */}
            {isStrategy && (
                <Collapse bordered={false}>
                    <CollapseItem header={t('callCenter.form.masaConfig')} name="masa">
                        <FormItem
                            label={t('callCenter.form.implementation')}
                            field="masa_implementation"
                        >
                            <Select placeholder={t('callCenter.form.implementationPlaceholder')} allowClear>
                                {/* Options populated dynamically */}
                            </Select>
                        </FormItem>
                        <FormItem
                            label={t('callCenter.form.customerGroup')}
                            field="masa_customer_group"
                        >
                            <Select placeholder={t('callCenter.form.customerGroupPlaceholder')} allowClear>
                                {/* Options populated dynamically */}
                            </Select>
                        </FormItem>
                    </CollapseItem>
                </Collapse>
            )}
        </Form>
    );
};

export default StepBasicInfo;
