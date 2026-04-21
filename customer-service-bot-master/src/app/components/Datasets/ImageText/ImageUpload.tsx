import type { FC } from 'react';
import { Upload, Message } from '@arco-design/web-react';
import { IconImage } from '@arco-design/web-react/icon';
import { useTranslation } from 'react-i18next';
import { uploadImage } from '@/services/datasets';

type ImagePreviewProps = {
    doc_img_qa_id: string;
    onSuccess?: () => void;
};

const ImageUpload: FC<ImagePreviewProps> = ({ doc_img_qa_id, onSuccess }) => {
    const { t } = useTranslation();

    const onUpload = async (option) => {
        const { file } = option;
        const formData = new FormData();
        formData.append('file', file);
        formData.append('doc_img_qa_id', doc_img_qa_id);
        await uploadImage(formData);
        Message.success(t('common.api.actionSuccess'));
        onSuccess && onSuccess();
    };

    return (
        <div>
            <Upload className="w-full" accept="image/*" customRequest={onUpload} multiple>
                <div className="flex items-center justify-center w-full h-[36px] rounded-md bg-gray-75 border border-gray-200 cursor-pointer">
                    <IconImage />
                    <span className="ml-2">{t('common.imageUploader.upload')}</span>
                </div>
            </Upload>
        </div>
    );
};

export default ImageUpload;
