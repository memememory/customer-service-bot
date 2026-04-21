'use client';
import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Upload, Form, Input, Checkbox, Button, Message } from '@arco-design/web-react';
import { IconEdit } from '@arco-design/web-react/icon';
const FormItem = Form.Item;
const TextArea = Input.TextArea;
import ModalBox from '@/app/components/Widget/Modal';
import { createMark, updateApp, creatIcon, upLoadIcon } from '@/services/app';
import UploadIcon from '@/assets/icons/uploadIcon.svg';
import AiCreate from '@/assets/icons/aiCreate.svg';
import './index.css';
import SystemIcon from '@/assets/logo/system-logo.png';
import Image from 'next/image';
import AppIcon from '@/app/components/App/AppIcon';

type AppEditModalProps = {
    appDetail: any;
    visible: boolean;
    onSuccess: (data) => void;
    onClose: () => void;
};

const EditName = ({ appDetail, visible, onSuccess, onClose }: AppEditModalProps) => {
    const { t } = useTranslation();
    const [form] = Form.useForm();
    const [fileContent, setFileContent] = useState<any>({});
    const [isUploading, setIsUploading] = useState(false);
    const [img, setImg] = useState(appDetail.icon ? appDetail.icon : '');

    // 监听 appDetail 变化，重置表单
    useEffect(() => {
        if (visible && appDetail) {
            form.setFieldsValue({
                name: appDetail.name || '',
                description: appDetail.description || '',
            });
        }
    }, [visible, appDetail, form]);

    const sure = async (changeValue) => {
        const data = {
            id: appDetail.id,
            name: changeValue.name,
            description: changeValue.description,
            team_id: appDetail.team_id,
            permission: appDetail.permission,
            partial_members: appDetail.partial_members,
            icon: img,
        };
        try {
            const response = await updateApp(data);
            if (response) {
                Message.success('更新成功');
                const updatedAppDetail = { ...appDetail, ...data };
                onSuccess(updatedAppDetail);
            } else {
                Message.error('更新失败');
            }
        } catch (error) {
            Message.error('更新失败: ' + error.message);
        }
    };

    const onUpload = (file) => {
        return new Promise((resolve, reject) => {
            console.log(file);
            setFileContent(file);
            handleConfirmUpload(file);
        });
    };

    const handleConfirmUpload = async (file) => {
        if (isUploading) {
            return;
        }

        setIsUploading(true);
        const formData = new FormData();
        formData.append('file', file);
        formData.append('id', appDetail.id);
        formData.append('name', appDetail.name);
        try {
            const response: any = await upLoadIcon(formData);
            if (response) {
                setImg(response.url);
            }
        } catch (error) {
            Message.error(t('common.api.actionFailed'));
        } finally {
            setIsUploading(false);
        }
    };
    const creatImg = async () => {
        const data = {
            id: appDetail.id,
            name: appDetail.name,
            description: appDetail.description,
        };

        const response: any = await creatIcon(data);
        if (response) {
            setImg(response.url);
        } else {
        }
    };

    return (
        <ModalBox visible={visible} alignCenter={false} onCancel={onClose} className="sm:min-w-[528px]" footer={null}>
            <div className="mb-4 text-text-primary text-base  font-bold"> 编辑Agent</div>
            <Form style={{ width: '100%' }} autoComplete="off" layout="vertical" form={form} onSubmit={sure}>
                <FormItem label="图标" field="icon">
                    <div className="flex items-end justify-start">
                        <Upload autoUpload={true} action="/" accept=".png,.jpg,.gif" beforeUpload={onUpload} showUploadList={false}>
                            <div className="relative group  cursor-pointer rounded-lg overflow-hidden">
                                {img ? (
                                    <div className="agentBg">
                                        <AppIcon url={img} width={68} height={68} />
                                    </div>
                                ) : (
                                    <Image alt="logo" width={68} height={68} className="agentBg" src={SystemIcon} />
                                )}
                                <div className="hidden group-hover:flex items-center justify-center absolute left-0 right-0 top-0 bottom-0  bg-black/35">
                                    <IconEdit className=" text-white w-4 h-4" />
                                </div>
                            </div>
                        </Upload>

                        <div className="aicreat cursor-pointer ml-2" onClick={creatImg}>
                            <AiCreate />
                            <span className="aicreattext">AI生成</span>
                        </div>
                    </div>
                </FormItem>
                <FormItem
                    label="Agent名称"
                    requiredSymbol={{ position: 'end' }}
                    field="name"
                    rules={[{ required: true, message: t('app.newApp.nameNotEmpty') }]}
                >
                    <Input maxLength={20} showWordLimit placeholder={t('appAnnotation.editModal.placeholder')} />
                </FormItem>
                <FormItem label="Agent功能介绍" field="description">
                    <TextArea placeholder="请介绍Agent的功能" className="min-h-24 w-full " maxLength={200} showWordLimit />
                </FormItem>
                <FormItem className="flex justify-end items-center mb-0">
                    <Button className="h-8 w-16 rounded-lg" onClick={onClose}>
                        {t('appAnnotation.batchModal.cancel')}
                    </Button>
                    <Button className="h-8 w-16 ml-3 rounded-lg" type="primary" htmlType="submit">
                        {t('appAnnotation.batchModal.ok')}
                    </Button>
                </FormItem>
            </Form>
        </ModalBox>
    );
};

export default EditName;
