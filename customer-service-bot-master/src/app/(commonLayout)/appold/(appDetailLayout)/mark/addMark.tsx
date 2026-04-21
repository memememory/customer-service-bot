'use client';
import { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Table, TableColumnProps, Form, Input, Checkbox, Button, Message } from '@arco-design/web-react';
const FormItem = Form.Item;
const TextArea = Input.TextArea;
import ModalBox from '@/app/components/Widget/Modal';
import { createMark } from '@/services/app';

type AppEditModalProps = {
    botId: string;
    visible: boolean;
    onSuccess: () => void;
    onClose: () => void;
};

const addMark = ({ botId, visible, onSuccess, onClose }: AppEditModalProps) => {
    const { t } = useTranslation();
    const [form] = Form.useForm();

    const sure = async (changeValue) => {
        const data = {
            group_id: localStorage.getItem('group_id'),
            team_id: localStorage.getItem('team_id'),
            bot_id: botId,
        };
        const finalParams = {
            ...changeValue,
            ...data,
        };
        const response = await createMark(finalParams);
        if (response) {
            Message.success('新增成功');
            onSuccess();
        } else {
            Message.error('新增失败');
        }
    };

    return (
        <ModalBox visible={visible} alignCenter={false} onCancel={onClose} className="sm:min-w-[528px]" footer={null}>
            <div className="mb-4 text-[#252525]  text-base  font-bold"> {t('appAnnotation.addModal.title')}</div>
            <Form style={{ width: '100%' }} autoComplete="off" layout="vertical" form={form} onSubmit={sure}>
                <FormItem
                    label={t('appAnnotation.addModal.queryName')}
                    field="question"
                    rules={[{ required: true, message: t('appAnnotation.errorMessage.queryRequired') }]}
                >
                    <Input placeholder={t('appAnnotation.editModal.placeholder')} className="rounded-md" />
                </FormItem>
                <FormItem
                    label={t('appAnnotation.addModal.answerName')}
                    field="answer"
                    rules={[{ required: true, message: t('appAnnotation.errorMessage.answerRequired') }]}
                >
                    <Input placeholder={t('appAnnotation.editModal.placeholder')} className="rounded-md" />
                </FormItem>
                <FormItem label={t('appAnnotation.addModal.match')} field="similar_questions">
                    <TextArea placeholder={t('appAnnotation.editModal.placeholderM')} autoSize className="min-h-[64px] w-full rounded-md" />
                </FormItem>
                <FormItem className="flex justify-end items-center mb-0">
                    <Button className="h-7 w-16" onClick={onClose}>
                        {t('appAnnotation.batchModal.cancel')}
                    </Button>
                    <Button className="h-7 w-16 ml-3" type="primary" htmlType="submit">
                        {t('appAnnotation.batchModal.ok')}
                    </Button>
                </FormItem>
            </Form>
        </ModalBox>
    );
};

export default addMark;
