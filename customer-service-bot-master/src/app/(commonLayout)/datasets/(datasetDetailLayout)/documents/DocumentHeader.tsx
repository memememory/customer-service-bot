'use client';

import { FC, useMemo } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useTranslation } from 'react-i18next';

import { Badge, BadgeProps, Dropdown, Menu, Modal, Message } from '@arco-design/web-react';

import RenameModal from '@/app/components/Datasets/RenameModal';
import TypeIcon from '@/app/components/Widget/Icons/TypeIcon';

import { IconMore } from '@arco-design/web-react/icon';
import IconArrowLeft from '@/assets/icons/arrowLeft.svg';
import IconFolder from '@/assets/icons/folder.svg';
// import IconFileTextPlus from '@/assets/icons/fileTextPlus.svg';

import { useKnowledge } from '@/hooks/useKnowledge';
import { useFileRename } from '@/app/(commonLayout)/datasets/hooks/useDataset';
import { deleteFile } from '@/services/file';

import { FileMoreInfoResponse } from '@/types/file';

type DocumentHeaderProps = {
    datasetName: string;
    description: string;
    fileMoreInfo: FileMoreInfoResponse;
    mutateInfo: () => void;
};

const DocumentHeader: FC<DocumentHeaderProps> = ({ datasetName = '-', description = '-', fileMoreInfo, mutateInfo }) => {
    const { t } = useTranslation();
    const router = useRouter();
    const pathname = usePathname();
    const isInDetailPage = pathname.includes('/detail');

    const searchParams = useSearchParams();
    const datasetId = searchParams.get('datasetId');
    const fileId = searchParams.get('fileId');

    const headerTitle = useMemo(() => {
        const filename = fileMoreInfo?.basic_info.name ? `${fileMoreInfo?.basic_info.name}.${fileMoreInfo?.basic_info.ext}` : '-';
        return !isInDetailPage ? datasetName : filename;
    }, [datasetName, fileMoreInfo, isInDetailPage]);

    const { formatDocStatusMap } = useKnowledge();
    const { renameVisiable, setRenameVisiable, currentFile, onClickRename, submitRename } = useFileRename();
    const statusMap = formatDocStatusMap(fileMoreInfo?.basic_info);

    const onGoBack = () => {
        router.push(`/datasets/documents?datasetId=${datasetId}`);
    };

    const onClickDelete = () => {
        Modal.confirm({
            style: { width: 350, top: '-10%' },
            title: t('datasetDocuments.list.delete.title'),
            content: <p className="text-center">{t('datasetDocuments.list.delete.content')}</p>,
            okButtonProps: { status: 'danger' },
            okText: t('common.operation.sure'),
            cancelText: t('common.operation.cancel'),
            onOk: () => {
                return deleteFile(fileId).then((res) => {
                    Message.success(t('common.api.actionSuccess'));
                    onGoBack();
                });
            },
        });
    };

    const onClickDetailSetting = () => {
        router.push(`/datasets/documents/detail/settings?datasetId=${datasetId}&fileId=${fileId}`);
    };

    const moreDropList = (
        <Menu>
            <Menu.Item key="1" onClick={() => onClickRename(fileMoreInfo.basic_info)}>
                {t('common.operation.rename')}
            </Menu.Item>
            <Menu.Item key="2" onClick={onClickDetailSetting}>
                {t('datasetDocuments.list.action.settings')}
            </Menu.Item>
            <Menu.Item key="3" onClick={onClickDelete}>
                <span className="text-rose-500">{t('common.operation.delete')}</span>
            </Menu.Item>
        </Menu>
    );

    return (
        <>
            <div className="py-3 flex items-center border-b border-gray-200">
                {isInDetailPage && (
                    <div
                        className="flex justify-center items-center w-8 h-8 mr-4 border rounded-full shadow-md shadow-gray-150 hover:border-gray-300 hover:shadow-gray-150 cursor-pointer transition-all duration-300"
                        onClick={onGoBack}
                    >
                        <IconArrowLeft className="w-4 h-4 fill-primary-600" />
                    </div>
                )}
                <div className="grow">
                    <div className="flex items-center">
                        <div className="flex items-center justify-center w-6 h-6 p-1 mr-2 border rounded">
                            {isInDetailPage ? <TypeIcon type={fileMoreInfo?.basic_info.ext} size="md" /> : <IconFolder />}
                        </div>
                        <h1 className="m-0 text-base font-medium leading-6 text-gray-850">{headerTitle}</h1>
                    </div>
                    {!isInDetailPage && <p className="mt-1 text-xs font-normal leading-5 text-gray-550">{description}</p>}
                </div>
                {isInDetailPage && (
                    <>
                        <div className="flex items-center space-x-2">
                            <div className="flex items-center h-7 px-3 py-[3px] box-border border rounded">
                                <Badge status={statusMap.status as BadgeProps['status']} />
                                <span className="ml-1">{statusMap.stateDesc}</span>
                            </div>
                            {/* <div className="flex items-center h-7 px-3 py-[3px] box-border border rounded cursor-pointer hover:border-gray-300" onClick={() => setNewSectionVisiable(true)}>
                                    <IconFileTextPlus />
                                    <span className="ml-1">添加分段</span>
                                </div> */}
                            <Dropdown droplist={moreDropList} trigger="click" position="bottom">
                                <div className="flex items-center h-7 px-3 py-[3px] box-border border rounded cursor-pointer hover:border-gray-300">
                                    <IconMore />
                                </div>
                            </Dropdown>
                        </div>
                        <RenameModal
                            visible={renameVisiable}
                            modalTitle={t('common.operation.rename')}
                            fieldLabel={t('datasetDocuments.list.table.header.fileName')}
                            oldName={`${currentFile?.name}.${currentFile?.ext}`}
                            onClose={() => setRenameVisiable(false)}
                            onConfirm={(newName) => submitRename(newName, mutateInfo)}
                        />
                    </>
                )}
            </div>
        </>
    );
};

export default DocumentHeader;
