import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Message } from '@arco-design/web-react';
import ModalBox from '@/app/components/Widget/Modal';
import AutoHeightTextArea from '@/app/components/Widget/AutoHeightTextArea';

import { createDocumentSegment, updateDocumentSegment, createQaSegment, updateQaSegment } from '@/services/datasets';

import { FileMoreInfoResponse } from '@/types/file';
import { DocumentSectionInfo, DocumentElementType, QaSegmentInfo } from '@/types/datasets';

const SECTION_CATEGORY_MAP = {
    doc: 'Text',
    docx: 'Text',
    txt: 'Text',
    md: 'Text',
    pdf: 'Text',
    csv: 'Table',
    xls: 'Table',
    xlsx: 'Table',
};

type SectionEditModalProps = {
    visible: boolean;
    // datasetId: string;
    // fileId: string;
    // orderId: number;
    orderIdDesc: string | number;
    sectionInfo: DocumentSectionInfo;
    docType: DocumentElementType;
    fileMoreInfo?: FileMoreInfoResponse;
    // modalTitle?: string;
    modalType: string;
    onClose?: () => void;
    onConfirm?: (newName: string) => void;
    onAddSuccess?: (detail: DocumentSectionInfo | QaSegmentInfo) => void;
    onUpdateSuccess?: (detail: DocumentSectionInfo | QaSegmentInfo) => void;
};

const SectionEditModal = ({
    visible,
    sectionInfo,
    docType,
    // datasetId,
    // fileId,
    // orderId,
    orderIdDesc,
    modalType,
    onClose,
    onConfirm,
    onAddSuccess,
    onUpdateSuccess,
}: SectionEditModalProps) => {
    const { t } = useTranslation();

    const [content, setContent] = useState(modalType === 'edit' ? sectionInfo?.text : '');
    const [question, setQuestion] = useState(modalType === 'edit' ? sectionInfo?.question : '');
    const [answer, setAnswer] = useState(modalType === 'edit' ? sectionInfo?.answer : '');

    const modalTitle = useMemo(() => {
        if (modalType === 'add') {
            if (docType === DocumentElementType.BLOCK) {
                return t('datasetDocuments.segment.newTextSegment');
            } else if (docType === DocumentElementType.QA) {
                return t('datasetDocuments.segment.newQaSegment');
            }
        } else if (modalType === 'edit') {
            if (docType === DocumentElementType.BLOCK) {
                return t('datasetDocuments.segment.editTextSegment');
            } else if (docType === DocumentElementType.QA) {
                return t('datasetDocuments.segment.editQaSegment');
            }
        }
    }, [modalType, docType]);

    const onCloseModal = () => {
        onClose && onClose();
    };

    const [loading, setLoading] = useState(false);

    const getTextSegmentParams = () => {
        const ext = sectionInfo.ext;
        const params = {
            id: modalType === 'edit' ? sectionInfo.id : null,
            file_id: sectionInfo.file_id,
            ext,
            kb_id: sectionInfo.kb_id,
            order_id: sectionInfo.order_id + 1,
            text: content,
            category: SECTION_CATEGORY_MAP[ext],
            element_type: sectionInfo.element_type,
            metadata: sectionInfo.metadata,
        };
        return params;
    };

    const submitTextSegment = async () => {
        const params = getTextSegmentParams();
        if (modalType === 'add') {
            const res = await createDocumentSegment(params);
            Message.success(t('common.api.actionSuccess'));

            onAddSuccess && onAddSuccess(res.doc_element);
        } else {
            await updateDocumentSegment(params);
            Message.success(t('common.api.actionSuccess'));
            sectionInfo.text = content;
            onUpdateSuccess && onUpdateSuccess(sectionInfo);
        }
    };

    const submitQaSegment = async () => {
        const params = {
            datasetId: sectionInfo.kb_id,
            fileId: sectionInfo.file_id,
            question,
            answer,
        };
        if (modalType === 'add') {
            const res = await createQaSegment(params);
            Message.success(t('common.api.actionSuccess'));
            onAddSuccess && onAddSuccess(res.doc_qa);
        } else {
            await updateQaSegment({ id: sectionInfo.id, question, answer });
            Message.success(t('common.api.actionSuccess'));
            sectionInfo.question = question;
            sectionInfo.answer = answer;
            onUpdateSuccess && onUpdateSuccess(sectionInfo);
        }
    };

    const onClickConfirm = async () => {
        setLoading(true);
        try {
            if (docType === DocumentElementType.QA) {
                await submitQaSegment();
            } else {
                await submitTextSegment();
            }
        } finally {
            setLoading(false);
        }
        onConfirm && onConfirm(content);
        onCloseModal();
    };

    const renderContent = () => {
        if (docType === DocumentElementType.QA) {
            return (
                <>
                    <div className="mb-1 text-xs font-medium text-gray-500">QUESTION</div>
                    <AutoHeightTextArea
                        className="mb-4"
                        innerClassName="leading-6 text-md text-gray-800"
                        value={question}
                        placeholder={t('datasetDocuments.segment.questionPlaceholder') || ''}
                        onChange={(e) => setQuestion(e.target.value)}
                        autoFocus
                    />
                    <div className="mb-1 text-xs font-medium text-gray-500">ANSWER</div>
                    <AutoHeightTextArea
                        className="mb-4"
                        innerClassName="leading-6 text-md text-gray-800"
                        value={answer}
                        placeholder={t('datasetDocuments.segment.answerPlaceholder') || ''}
                        onChange={(e) => setAnswer(e.target.value)}
                    />
                </>
            );
        }
        return (
            <AutoHeightTextArea
                value={content}
                placeholder={t('datasetDocuments.segment.contentPlaceholder')}
                onChange={(e) => setContent(e.target.value)}
            />
        );
    };

    return (
        <ModalBox alignCenter={false} title={modalTitle} visible={visible} onCancel={onCloseModal} footer={null}>
            <div className="h-[300px] pt-4 overflow-auto">{renderContent()}</div>
            <div className="flex items-center pt-5">
                {modalType === 'add' && docType === DocumentElementType.BLOCK && (
                    <div className="flex items-center">
                        <span>{t('datasetDocuments.segment.orderIdDesc')}</span>
                        <span className="px-2 mx-1 text-gray-550 rounded bg-gray-150"># {orderIdDesc}</span>
                        <span>{t('datasetDocuments.segment.after')}</span>
                    </div>
                )}
                <div className="space-x-4 ml-auto">
                    <Button key="cancel" onClick={onCloseModal}>
                        {t('common.operation.cancel')}
                    </Button>
                    <Button key="submit" type="primary" onClick={onClickConfirm} loading={loading}>
                        {t('common.operation.confirm')}
                    </Button>
                </div>
            </div>
        </ModalBox>
    );
};

export default SectionEditModal;
