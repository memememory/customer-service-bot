'use client';

import { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Table, TableColumnProps, Form, Input, Checkbox, Button, Message } from '@arco-design/web-react';
const FormItem = Form.Item;
const TextArea = Input.TextArea;
import ModalBox from '@/app/components/Widget/Modal';
import { createSynonyms, updateSynonyms } from '@/services/app';
type AppEditModalProps = {
    botId: string;
    visible: boolean;
    item: any;
    onSuccess: () => void;
    onClose: () => void;
};

const accountAdd = ({ botId, visible, item, onSuccess, onClose }: AppEditModalProps) => {
    const { t } = useTranslation();
    const [form] = Form.useForm();

    const sure = async (changeValue) => {
        if (item && item.id) {
            const data = {
                group_id: localStorage.getItem('group_id'),
                team_id: localStorage.getItem('team_id'),
                id: item.id,
            };
            const finalParams = {
                ...changeValue,
                ...data,
            };
            const response = await updateSynonyms(finalParams);
            if (response) {
                Message.success('编辑成功');
                onSuccess();
            } else {
                Message.error('编辑失败');
            }
        } else {
            const data = {
                group_id: localStorage.getItem('group_id'),
                team_id: localStorage.getItem('team_id'),
                bot_id: botId,
            };
            const finalParams = {
                ...changeValue,
                ...data,
            };
            const response = await createSynonyms(finalParams);
            if (response) {
                Message.success('新增成功');
                onSuccess();
            } else {
                Message.error('新增失败');
            }
        }
    };

    return (
        <ModalBox visible={true} alignCenter={false} onCancel={onClose} className="sm:min-w-[528px]" footer={null}>
            <div className="mb-4 text-base font-bold">{item === null ? t('appLog.synonym.add') : t('appLog.synonym.edit')}</div>
            <Form
                style={{ width: '100%' }}
                autoComplete="off"
                layout="vertical"
                form={form}
                onSubmit={sure}
                initialValues={item && item.id ? { word: item.word, synonym: item.synonym } : {}}
            >
                <FormItem label={t('appLog.synonym.word')} field="word" rules={[{ required: true }]}>
                    <Input placeholder={t('appAnnotation.editModal.placeholder')} className="rounded-md" />
                </FormItem>
                {/* 编辑功能后台不支持#分隔 */}
                {item && item.id ? (
                    <FormItem label={t('appLog.synonym.title') + ' ' + t('appLog.synonym.tips')} field="synonym" rules={[{ required: true }]}>
                        <TextArea placeholder={t('appAnnotation.editModal.placeholder')} autoSize className="min-h-[64px] w-full rounded-md" />
                    </FormItem>
                ) : (
                    <FormItem label={t('appLog.synonym.title')} field="synonym" rules={[{ required: true }]}>
                        <TextArea placeholder={t('appAnnotation.editModal.placeholderM')} autoSize className="min-h-[64px] w-full rounded-md" />
                    </FormItem>
                )}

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

export default accountAdd;
