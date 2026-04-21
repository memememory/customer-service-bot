'use client';

import { useState, useEffect } from 'react';
import classNames from '@/utils/classnames';
import { Button, Message, Input, Tag } from '@arco-design/web-react';
import RadioCard from '@/app/components/Widget/RadioCard';
import ModelSelector from '@/app/components/ModelProvider/ModelSelector';
import PermissionSelector from '@/app/components/Permission/PermissionSelector';
import RetrievalMethodConfig from '@/app/components/Datasets/RetrievalMethodConfig';
import { useModelListAndDefaultModel } from '@/app/components/ModelProvider/hooks';
import { useDatasetDetailContext } from '@/context/DatasetDetailContext';

import useRequest from '@/hooks/useRequest';
import { updateDataset } from '@/services/datasets';

import { RetrievalConfig } from '@/types/app';
import { ModelStatusEnum, ModelTypeEnum, DefaultModel, DEFAULT_EMBEDDING_MODEL } from '@/types/model';
import { DatasetPermission, IndexTechniqueType } from '@/types/datasets';
// import { EMBEDDING_MODEL_LIST } from '../constants';
import type { Member, SelectedMember } from '@/types/common';

import IconFolder from '@/assets/icons/folder.svg';

import style from '../style.module.css';
import { t } from 'i18next';
import { useAppContext } from '@/context/AppContext';
import { teamList, teamMemberList } from '@/services/user';
const TextArea = Input.TextArea;

const DatasetSettings = () => {
    const { dataset: currentDataset, mutateDatasetRes } = useDatasetDetailContext();

    const [datasetName, setDatasetName] = useState(currentDataset?.name || '');
    const [description, setDescription] = useState(currentDataset?.description || '');

    const [permission, setPermission] = useState(currentDataset?.permission || DatasetPermission.ONLY_ME);
    const [selectedMemberIds, setSelectedMemberIds] = useState(currentDataset?.partial_members || []);
    const [selectedMembers, setSelectedMembers] = useState<Member[]>(() => {
        if (currentDataset?.partial_members && currentDataset.partial_members.length > 0) {
            return currentDataset.partial_members.map((m) => {
                return { ...m, id: m.user_id };
            });
        }
        return [];
    });
    const [memberList, setMemberList] = useState<Member[]>([]);

    const [indexTechniqueType, setIndexTechniqueType] = useState(currentDataset?.indexing_technique);

    const { modelList, defaultModel: defaultEmbeddingModel } = useModelListAndDefaultModel(ModelTypeEnum.textEmbedding);
    const [retrievalConfig, setRetrievalConfig] = useState(currentDataset?.retrieval_model as RetrievalConfig);
    const [embeddingModel, setEmbeddingModel] = useState<DefaultModel>({
        provider: currentDataset?.embedding_model_provider || defaultEmbeddingModel?.provider_name,
        model: currentDataset?.embedding_model || defaultEmbeddingModel?.model,
        modelId: currentDataset?.embedding_model_id || defaultEmbeddingModel?.id,
    });
    const { userInfo, selectGoupId, selectTeamId } = useAppContext();
    useEffect(() => {
        if (!currentDataset?.embedding_model && defaultEmbeddingModel) {
            setEmbeddingModel({
                provider: defaultEmbeddingModel.provider_name,
                model: defaultEmbeddingModel.model,
                modelId: defaultEmbeddingModel.id,
            });
        }
    }, [defaultEmbeddingModel, currentDataset]);

    const { loading, runAsync: updateDatasetSetting } = useRequest(updateDataset);

    const getSaveParams = () => {
        let partial_members = [];
        selectedMembers.map((item) => {
            partial_members.push({
                user_id: item.id,
                permission: item.id === userInfo.id ? 'edit' : item.permitType,
            });
        });
        console.log(partial_members);
        return {
            id: currentDataset!.id,
            name: datasetName,
            description,
            permission,
            partial_members,
            indexing_technique: indexTechniqueType,
            retrieval_model: {
                ...retrievalConfig,
            },
            embedding_model: embeddingModel.model,
            embedding_model_provider: embeddingModel.provider,
            group_id: selectGoupId,
            team_id: selectTeamId,
        };
    };

    const onSaveSettings = () => {
        const params = getSaveParams();

        updateDatasetSetting(params).then((res) => {
            Message.success(t('common.api.actionSuccess'));
            mutateDatasetRes && mutateDatasetRes();
        });
    };
    const selectTeam = () => {
        setMemberList([]);
        // setTeamId(team_id);
        teamMemberList({
            group_id: localStorage.getItem('group_id'),
            team_id: localStorage.getItem('team_id'),
            offset: 0,
            limit: 100,
        }).then((res) => {
            const newList = res.list.map((item: any) => {
                return { ...item, id: item.user_id };
            });
            setMemberList(newList);
        });
    };
    useEffect(() => {
        selectTeam();
    }, []);

    return (
        <div className="w-[600px]">
            <div className={style.stepContentSection}>
                <h3 className={style.stepContentSectionTitle}>{t('datasetSettings.form.name')}</h3>
                <Input placeholder={t('datasetSettings.form.namePlaceholder')} value={datasetName} onChange={setDatasetName} />
            </div>
            <div className={style.stepContentSection}>
                <h3 className={style.stepContentSectionTitle}>{t('datasetSettings.form.desc')}</h3>
                <TextArea
                    placeholder={t('datasetSettings.form.descPlaceholder')}
                    style={{ minHeight: 80 }}
                    value={description}
                    onChange={setDescription}
                />
            </div>
            <div className={style.stepContentSection}>
                <h3 className={style.stepContentSectionTitle}>{t('datasetSettings.form.permissions')}</h3>
                <PermissionSelector
                    // disabled={!currentDataset?.embedding_available || isCurrentWorkspaceDatasetOperator}
                    permission={permission}
                    // value={selectedMemberIds}
                    value={selectedMembers}
                    onChange={setPermission}
                    onMemberSelect={(members) => {
                        setSelectedMembers(members);
                        // setSelectedMemberIds(members.map((m) => m.id));
                    }}
                    memberList={memberList}
                />
            </div>
            <div className={style.stepContentSection}>
                <h3 className={style.stepContentSectionTitle}>{t('datasetSettings.form.indexMethod')}</h3>
                <div className={classNames(style.stepContentSectionBox)}>
                    <div className="w-1/2">
                        <RadioCard
                            className="bg-gray-75"
                            icon={<IconFolder className="w-5 h-5" />}
                            title={
                                <div className="flex items-center">
                                    <span className="mr-2">{t('datasetSettings.form.indexMethodHighQuality')}</span>
                                    <Tag color="blue" size="small" bordered>
                                        {t('datasetCreation.stepTwo.recommend')}
                                    </Tag>
                                </div>
                            }
                            description={t('datasetSettings.form.indexMethodHighQualityTip')}
                            isChosen={indexTechniqueType === IndexTechniqueType.HIGH_QUALITY}
                            onChosen={() => setIndexTechniqueType(IndexTechniqueType.HIGH_QUALITY)}
                        />
                    </div>
                </div>
            </div>
            <div className={style.stepContentSection}>
                <h3 className={style.stepContentSectionTitle}>{t('datasetSettings.form.embeddingModel')}</h3>
                <div className={classNames(style.stepContentSectionBox)}>
                    <ModelSelector defaultModel={embeddingModel} modelList={modelList} onSelect={setEmbeddingModel} />
                </div>
            </div>
            <div className={style.stepContentSection}>
                <h3 className={style.stepContentSectionTitle}>{t('datasetSettings.form.retrievalSetting.title')}</h3>
                <div className={classNames(style.stepContentSectionBox)}>
                    <RetrievalMethodConfig configValue={retrievalConfig} onChange={setRetrievalConfig} />
                </div>
            </div>
            <div className={style.stepAction}>
                <Button className={style.stepActionBtn} type="primary" loading={loading} onClick={onSaveSettings}>
                    {t('common.operation.save')}
                </Button>
            </div>
        </div>
    );
};

export default DatasetSettings;
