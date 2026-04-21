'use client';
import { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Grid, Button, Upload, Message, Modal } from '@arco-design/web-react';
const Row = Grid.Row;
const Col = Grid.Col;
import { IconDownload, IconDelete, IconPlus, IconMore } from '@arco-design/web-react/icon';
import ModalBox from '@/app/components/Widget/Modal';
import UploadIcon from '@/assets/icons/uploadIcon.svg';
import { uploadMark } from '@/services/app';
import { downloadFAQTemplate } from '@/services/file';
import { getFileType, fileToBase64, getFileSize, downloadBlob } from '@/utils';

type AppEditModalProps = {
    botId: string;
    visible: Boolean;
    onSuccess: () => void;
    onClose: () => void;
};

const ImportMark = ({ botId, visible, onSuccess, onClose }: AppEditModalProps) => {
    const { t } = useTranslation();
    const [fileContent, setFileContent] = useState<any>({});
    const [isUploading, setIsUploading] = useState(false); // 新增状态，用于控制按钮禁用

    const onUpload = (file) => {
        return new Promise((resolve, reject) => {
            console.log(file);
            setFileContent(file);
        });
    };

    const handleDelete = () => {
        setFileContent({});
    };

    const handleConfirmUpload = async () => {
        if (isUploading) {
            return; // 如果正在上传，直接返回，禁止连续点击
        }
        if (!fileContent.name) {
            Message.error('请先上传文件');
            return;
        }
        setIsUploading(true); // 开始上传，禁用按钮
        const formData = new FormData();
        formData.append('file', fileContent);
        formData.append('group_id', localStorage.getItem('group_id'));
        formData.append('team_id', localStorage.getItem('team_id'));
        formData.append('bot_id', botId);
        try {
            await uploadMark(formData);
            Message.success(t('common.api.actionSuccess'));
            onSuccess();
            onClose();
        } catch (error) {
            Message.error(t('common.api.actionFailed'));
        } finally {
            setIsUploading(false); // 上传完成，重新启用按钮
        }
    };

    const onDownloadTemplate = () => {
        downloadFAQTemplate().then((blob) => {
            downloadBlob(blob, '标注模板.xlsx');
        });
    };

    return (
        <ModalBox visible={true} alignCenter={false} onCancel={onClose} className="sm:min-w-[528px]" footer={null}>
            <div className="mb-4 text-base font-bold">{t('appAnnotation.table.header.bulkImport')}</div>

            {fileContent?.name ? (
                <div className="mb-4 mt-4 flex justify-between h-10 items-center border rounded-md p-4 ">
                    <div>{fileContent?.name}</div>
                    <div>
                        <IconDelete style={{ fontSize: 14, color: '#93A3BC' }} className=" cursor-pointer" onClick={handleDelete} />
                    </div>
                </div>
            ) : (
                <Upload drag autoUpload={false} action="/" accept=".xls,.xlsx" beforeUpload={onUpload}>
                    <div className="flex h-[116px] w-full p-4 flex-col justify-center items-center rounded-md border border-dashed border-[#E5E6EB] bg-[rgba(247,248,250,0.70)]">
                        <UploadIcon />
                        <div>
                            将您的文件拖放到此处，或 <span style={{ color: '#3370FF' }}>选择文件</span>
                        </div>
                    </div>
                </Upload>
            )}

            <div className="mt-4">{t('appAnnotation.batchModal.tip')}</div>
            <div className="border mb-4 mt-4 rounded-md">
                {[0, 1, 2].map((item, index) => {
                    const rowClasses = `grid-demo ${item === 2 ? '' : 'border-b border-[#F7F8FA]'}`;
                    return (
                        <Row className={rowClasses} key={item}>
                            <Col span={12} className="leading-[36px] pl-3">
                                {t('appAnnotation.batchModal.question')} {item !== 0 ? item : ''}
                            </Col>
                            <Col span={12} className="leading-[36px] pl-3 ">
                                {t('appAnnotation.batchModal.answer')} {item !== 0 ? item : ''}
                            </Col>
                        </Row>
                    );
                })}
            </div>
            <div className=" text-[#2563EB] text-sm  mb-4">
                <span onClick={onDownloadTemplate} className="cursor-pointer">
                    <IconDownload />
                    下载模板
                </span>
            </div>
            <div className="flex justify-end">
                <Button className="h-7 w-16" onClick={onClose}>
                    {t('appAnnotation.batchModal.cancel')}
                </Button>
                <Button
                    className="h-7 w-16 ml-3"
                    type="primary"
                    onClick={handleConfirmUpload}
                    disabled={isUploading} // 根据状态禁用按钮
                >
                    {t('appAnnotation.batchModal.ok')}
                </Button>
            </div>
        </ModalBox>
    );
};

export default ImportMark;
