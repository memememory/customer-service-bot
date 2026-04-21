'use client';

import { FC, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useRouter, useSearchParams } from 'next/navigation';
import { Badge, BadgeProps, Button, Modal, Message, Switch } from '@arco-design/web-react';
import { IconPlus } from '@arco-design/web-react/icon';

import useRequest from '@/hooks/useRequest';
import { changeSegmentStatus, deleteSegment, changeDocImgQasStatus, deleteDocImgQas } from '@/services/datasets';
import { CommonStatusEnum } from '@/types/common';
import { DocumentSectionInfo, DocumentElementType } from '@/types/datasets';
import DeleteButton from '@/app/components/Widget/DeleteButton';
import SectionEditModal from '@/app/components/Datasets/Detail/SectionEditModal';
import Markdown from '@/app/components/Widget/Markdown';

const formatOrderId = (orderId: number) => {
    if (orderId < 9) {
        return `00${orderId + 1}`;
    } else if (orderId < 99) {
        return `0${orderId + 1}`;
    }
    return orderId + 1;
};

const formatSectionStatusMap = (status: CommonStatusEnum) => {
    const { t } = useTranslation();
    const statusMap = {
        [CommonStatusEnum.Enabled]: {
            statusDesc: t('datasetDocuments.list.status.enabled'),
            status: 'success',
        },
        [CommonStatusEnum.Disabled]: {
            statusDesc: t('datasetDocuments.list.status.disabled'),
            status: 'default',
        },
    };

    return (
        statusMap[status] || {
            statusDesc: '-',
            status: 'warning',
        }
    );
};

type SectionCardProps = {
    sectionInfo: DocumentSectionInfo;
    index?: number;
    onUpdateStatus?: (id: string, status: number) => void;
    onAddSuccess?: (createInfo: DocumentSectionInfo) => void;
    onUpdateSuccess?: (newInfo: DocumentSectionInfo) => void;
    onDelete?: (id: string) => void;
};

const SectionCard: FC<SectionCardProps> = ({ sectionInfo, index, onUpdateStatus, onAddSuccess, onUpdateSuccess, onDelete }) => {
    const { t } = useTranslation();
    const router = useRouter();
    const searchParams = useSearchParams();
    const datasetId = searchParams.get('datasetId');

    const [modalType, setModalType] = useState<'edit' | 'add'>('edit');

    const id = sectionInfo?.id;
    const order_id = sectionInfo.element_type === DocumentElementType.IMG_QA ? index : sectionInfo.order_id;
    const orderIdDesc = formatOrderId(order_id);
    const statusMap = formatSectionStatusMap(sectionInfo?.status);

    const onSwitchStatus = (checked: boolean) => {
        const status = 1 - Number(checked);
        if (sectionInfo.element_type === DocumentElementType.IMG_QA) {
            changeDocImgQasStatus({ id, status, type: sectionInfo.element_type }).then(() => {
                Message.success(t('common.api.actionSuccess'));
                onUpdateStatus && onUpdateStatus(id, status);
            });
        } else {
            changeSegmentStatus({ id, status, type: sectionInfo.element_type }).then(() => {
                Message.success(t('common.api.actionSuccess'));
                onUpdateStatus && onUpdateStatus(id, status);
            });
        }
    };

    const onClickDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        Modal.confirm({
            title: t('datasetDocuments.segment.delete'),
            autoFocus: false,
            style: { width: 350 },
            okButtonProps: { status: 'danger' },
            onOk: () => {
                if (sectionInfo.element_type === DocumentElementType.IMG_QA) {
                    return deleteDocImgQas({ id, type: sectionInfo.element_type }).then((res) => {
                        if (res.success) {
                            Message.success(t('common.api.actionSuccess'));
                            onDelete && onDelete(id);
                        }
                    });
                }
                return deleteSegment({ id, type: sectionInfo.element_type }).then((res) => {
                    if (res.success) {
                        Message.success(t('common.api.actionSuccess'));
                        onDelete && onDelete(id);
                    }
                });
            },
        });
    };

    const [newSectionVisiable, setNewSectionVisiable] = useState(false);

    const onClickAdd = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        setModalType('add');
        setNewSectionVisiable(true);
    };

    const onClickCard = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        if (sectionInfo.element_type === DocumentElementType.IMG_QA) {
            router.push(`/datasets/imageText/detail?datasetId=${datasetId}&elementId=${sectionInfo.id}`);
        } else {
            setModalType('edit');
            setNewSectionVisiable(true);
        }
    };

    const renderContent = () => {
        if (sectionInfo.element_type === DocumentElementType.QA || sectionInfo.element_type === DocumentElementType.IMG_QA) {
            return (
                <>
                    <div className="flex mb-2">
                        <div className="mr-2 text-[13px] font-semibold text-gray-400">Q</div>
                        <div className="text-[13px]">{sectionInfo.question}</div>
                    </div>
                    <div className="flex">
                        <div className="mr-2 text-[13px] font-semibold text-gray-400">A</div>
                        {sectionInfo.element_type === DocumentElementType.IMG_QA ? (
                            <Markdown content={sectionInfo.answer} />
                        ) : (
                            <div className="text-[13px]">{sectionInfo.answer}</div>
                        )}
                    </div>
                </>
            );
        }

        return sectionInfo.text;
    };

    return (
        <>
            <div
                className="group relative px-4 py-4 h-[172px] bg-gray-75 border border-gray-75 rounded cursor-pointer hover:border-gray-150 hover:bg-white hover:shadow-lg hover:shadow-gray-150 transition-all ease-out duration-300"
                onClick={onClickCard}
            >
                <div className="flex items-center justify-between mb-1 leading-5">
                    <span className="px-2 text-gray-550 border rounded-sm bg-white"># {orderIdDesc}</span>
                    <div className="flex items-center justify-between" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-start pt-[2px] text-xs">
                            <span className="mr-1">{statusMap.statusDesc}</span>
                            <Badge status={statusMap.status as BadgeProps['status']} />
                        </div>
                        <Switch
                            className="hidden group-hover:block ml-2"
                            size="small"
                            defaultChecked={Boolean(1 - sectionInfo?.status)}
                            onChange={onSwitchStatus}
                        />
                    </div>
                </div>
                <div className="text-sm text-neutral-850 h-[100px] font-normal leading-6 overflow-hidden text-ellipsis">{renderContent()}</div>
                <div className="hidden absolute bottom-0 left-0 right-0 px-3 py-2 group-hover:block">
                    <div className="flex items-center justify-between">
                        <div className="text-xs text-gray-550">
                            {sectionInfo?.text?.length || sectionInfo?.question?.length + sectionInfo?.answer?.length}{' '}
                            {t('datasetDocuments.segment.characters')}
                        </div>
                        <DeleteButton onClick={onClickDelete} />
                    </div>
                </div>
                {sectionInfo.element_type !== DocumentElementType.IMG_QA && (
                    <div className="hidden absolute top-1/2 right-[-12px] translate-y-[-50%] group-hover:block">
                        <div
                            className="flex items-center justify-center w-6 h-6 border border-primary-500 rounded-full bg-blue-50 cursor-pointer"
                            onClick={onClickAdd}
                        >
                            <IconPlus style={{ color: '#0E5BFF' }} />
                        </div>
                    </div>
                )}
            </div>
            {newSectionVisiable && (
                <SectionEditModal
                    visible={newSectionVisiable}
                    sectionInfo={sectionInfo}
                    docType={sectionInfo.element_type}
                    modalType={modalType}
                    orderIdDesc={orderIdDesc}
                    onClose={() => setNewSectionVisiable(false)}
                    onAddSuccess={onAddSuccess}
                    onUpdateSuccess={onUpdateSuccess}
                />
            )}
        </>
    );
};

export default SectionCard;
