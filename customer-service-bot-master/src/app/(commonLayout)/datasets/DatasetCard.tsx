'use client';

import { MouseEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Dropdown, Menu, Message, Modal } from '@arco-design/web-react';

import SettingModal from '@/app/components/Datasets/SettingModal';

import { IconMore } from '@arco-design/web-react/icon';
import IconFolder from '@/assets/icons/folder.svg';

import useRequest from '@/hooks/useRequest';
import { deleteDataset, checkUseDataset } from '@/services/datasets';

import classNames from '@/utils/classnames';
import { DatasetInfo } from '@/types/datasets';

export type DatasetCardProps = {
    dataset: DatasetInfo;
    onDelete?: (id: string) => void;
    onUpdate?: (dataset: DatasetInfo) => void;
};

const DatasetCard = ({ dataset, onDelete, onUpdate }: DatasetCardProps) => {
    const { t } = useTranslation();
    const router = useRouter();

    const onClickCard = (datasetId: string) => {
        router.push(`/datasets/documents?datasetId=${datasetId}`);
    };

    const [settingVisible, setSettingVisible] = useState(false);

    const onClickCreateEctype = (e: MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
    };

    const onClickMenu = (e: MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
    };

    const onClickDelete = (e: MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        let groupId = localStorage.getItem('group_id');
        let teamId = localStorage.getItem('team_id');
        let param = {
            kb_id: dataset.id,
            group_id: groupId,
            team_id: teamId,
        };
        checkUseDataset(param).then((res: any) => {
            if (res.list && res.list.length > 0) {
                const mergedNames = res.list.map((item) => item.name).join(', ');
                Modal.info({
                    title: '提示',
                    content: `此知识库正在被【${mergedNames}】使用，请先解除关联调用再删除。`,
                });
            } else {
                Modal.confirm({
                    title: t('dataset.deleteDatasetConfirmTitle'),
                    content: t('dataset.deleteDatasetConfirmContent')!,
                    okButtonProps: { status: 'danger' },
                    onOk: () => {
                        return deleteDataset({ id: dataset.id }).then((res) => {
                            if (res.success) {
                                Message.success(t('dataset.datasetDeleted'));
                                onDelete && onDelete(dataset.id);
                            }
                        });
                    },
                });
            }
        });
    };

    const cardOperationMenus = (
        <Menu onClick={onClickMenu}>
            <Menu.Item key="1" onClick={() => setSettingVisible(true)}>
                {t('common.operation.settings')}
            </Menu.Item>
            <Menu.Item key="3" onClick={onClickDelete}>
                <span className="text-rose-500">{t('common.operation.delete')}</span>
            </Menu.Item>
        </Menu>
    );

    const renderWordCount = (tokenNum: number = 0) => {
        if (tokenNum < 1000) {
            return `<1 ${t('dataset.wordCount')}`;
        }
        return `${Math.round(tokenNum / 1000)}${t('dataset.wordCount')}`;
    };

    return (
        <>
            <div
                className="group flex flex-col grow col-span-1 border rounded shadow-sm min-h-[174px] bg-white transition-all duration-300 ease-in-out cursor-pointer hover:shadow-md"
                data-disable-nprogress={true}
                onClick={(e) => {
                    e.preventDefault();
                    onClickCard(dataset.id);
                }}
            >
                <div className="flex pt-4 px-4 pb-2 items-center gap-3 grow-0 shrink-0">
                    <div
                        className={classNames(
                            'w-10 h-10 shrink-0 flex items-center justify-center p-2.5 bg-sky-50 rounded border-[0.5px] border-primary-600/[.5]'
                            // !dataset.embedding_available && 'opacity-50 hover:opacity-100'
                        )}
                    >
                        <IconFolder className="w-5 h-5 shrink-0" />
                    </div>
                    <div className="grow w-0">
                        <div className="flex items-center text-sm leading-5 font-semibold text-neutral-850">
                            <div
                                className={classNames(
                                    'truncate'
                                    // !dataset.embedding_available && 'opacity-50 hover:opacity-100'
                                )}
                                title={dataset.name}
                            >
                                {dataset.name}
                            </div>
                        </div>
                        <div className="flex items-center text-xs leading-5 text-gray-550">
                            <div
                                className={classNames(
                                    'truncate'
                                    // (!dataset.embedding_available || !dataset.document_count) && 'opacity-50'
                                )}
                                title={`${dataset.document_count}${t('dataset.documentCount')} · ${Math.round(dataset.token_num / 1000)}${t(
                                    'dataset.wordCount'
                                )} · ${dataset.app_count}${t('dataset.appCount')}`}
                            >
                                <span>
                                    {dataset.document_count}
                                    {t('dataset.documentCount')}
                                </span>
                                <span className="shrink-0 mx-0.5 w-1 text-gray-550">·</span>
                                <span>{renderWordCount(dataset.token_num)}</span>
                                <span className="shrink-0 mx-0.5 w-1 text-gray-550">·</span>
                                <span>
                                    {dataset.app_count}
                                    {t('dataset.appCount')}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
                <div
                    className={classNames(
                        'grow mb-2 px-[14px] max-h-[60px] text-xs leading-5 text-gray-550 overflow-hidden line-clamp-3'
                        // tags.length ? 'line-clamp-2' : 'line-clamp-4',
                        // !dataset.embedding_available && 'opacity-50 hover:opacity-100'
                    )}
                    title={dataset.description}
                >
                    {dataset.description}
                </div>
                <div className="shrink-0 flex items-center justify-between h-[40px] px-4 py-2 pr-2 pb-4">
                    <div className="grow"></div>
                    <Dropdown droplist={cardOperationMenus} trigger="click" position="br">
                        <div
                            className="flex items-center justify-center w-8 h-6 rounded transition-all duration-300 ease-in-out hover:bg-zinc-150"
                            onClick={(e) => {
                                e.stopPropagation();
                                e.preventDefault();
                            }}
                        >
                            <IconMore />
                        </div>
                    </Dropdown>
                </div>
            </div>
            {settingVisible && (
                <SettingModal visible={settingVisible} onClose={() => setSettingVisible(false)} datasetInfo={dataset} onSuccess={onUpdate} />
            )}
        </>
    );
};

export default DatasetCard;
