'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Modal, Input, Message, Select } from '@arco-design/web-react';
const Option = Select.Option;
import ModalBox from '@/app/components/Widget/Modal';

import useRequest from '@/hooks/useRequest';
import { updateApp } from '@/services/app';
import { AppInfo } from '@/types/app';

import IconRobot from '@/assets/icons/robot.svg';
import PermissionSelector from '@/app/components/Permission/PermissionSelector';
import { DatasetPermission, IndexTechniqueType } from '@/types/datasets';
import { useDatasetDetailContext } from '@/context/DatasetDetailContext';
import type { Member, SelectedMember } from '@/types/common';
import { useAppContext } from '@/context/AppContext';
import { teamList, teamMemberList, botPermission } from '@/services/user';
const TextArea = Input.TextArea;

type AppEditModalProps = {
    visible: boolean;
    appInfo: AppInfo;
    onSuccess: (appInfo: AppInfo) => void;
    onClose: () => void;
};

const AppEditModal = ({ visible, appInfo, onSuccess, onClose }: AppEditModalProps) => {
    const { t } = useTranslation();
    console.log(appInfo);
    const { runAsync: submitUpdateApp, loading } = useRequest(updateApp);
    let permissionValue = appInfo.permission ? appInfo.permission : DatasetPermission.ONLY_ME;
    const [permission, setPermission] = useState(permissionValue);
    const [selectedMemberIds, setSelectedMemberIds] = useState([]);
    const [selectedMembers, setSelectedMembers] = useState<Member[]>([]);
    const [memberList, setMemberList] = useState<Member[]>([]);

    const [teamDataList, setTeamDataList] = useState([]);
    const [teamId, setTeamId] = useState(appInfo?.team_id);

    const [formState, setFormState] = useState({
        name: appInfo.name || '',
        description: appInfo.description || '',
        group_id: appInfo.group_id,
    });

    const onCloseModal = () => {
        onClose && onClose();
    };

    const onSaveForm = () => {
        if (!formState.name.trim()) {
            Message.error(t('app.newApp.nameRequired'));
            return;
        }
        let partial_members = [];
        selectedMembers.map((item) => {
            partial_members.push({
                user_id: item.id,
                permission: item.permitType,
            });
        });
        submitUpdateApp({
            id: appInfo.id,
            ...formState,
            team_id: teamId,
            permission,
            partial_members,
        }).then((res) => {
            if (permission === 'only_me' || permission === 'all_team_members')
                botPermission({
                    id: appInfo.id,
                    permission,
                }).then((res) => {});
            Message.success(t('common.api.actionSuccess'));
            onSuccess && onSuccess(res);
            onCloseModal();
        });
    };
    useEffect(() => {
        selectTeam();
    }, []);
    const getTeamList = (offset: number, limit: number) => {
        setTeamDataList([]);
        teamList({
            group_id: appInfo.group_id,
            offset,
            limit,
        }).then((res) => {
            setTeamDataList(res.list);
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
    return (
        <ModalBox
            title={t('app.editAppTitle')}
            visible={visible}
            confirmLoading={loading}
            onCancel={onCloseModal}
            onConfirm={onSaveForm}
            cancelText={t('common.operation.cancel')}
            okText={t('common.operation.save')}
        >
            <div className="py-6 space-y-6">
                <div className="mb-4">
                    <div className="mb-1">
                        <label className="text-sm font-normal leading-6 text-neutral-850 cursor-pointer" htmlFor="iconAndName">
                            {t('app.newApp.captionName')}
                        </label>
                    </div>
                    <div className="flex items-center justify-between">
                        <div className="flex w-8 h-8 mr-[10px] items-center justify-center bg-blue-50 rounded">
                            <IconRobot className="w-6 h-6 shrink-0 fill-primary-600" />
                        </div>
                        <Input
                            id="iconAndName"
                            placeholder={t('app.newApp.appNamePlaceholder')}
                            value={formState.name}
                            onChange={(val) => {
                                setFormState({
                                    ...formState,
                                    name: val,
                                });
                            }}
                        />
                    </div>
                </div>
                <div className="mb-4">
                    <div className="mb-1">
                        <label className="mb-2 text-sm font-normal leading-6 text-neutral-850 cursor-pointer" htmlFor="description">
                            {t('app.newApp.captionDescription')}
                        </label>
                    </div>
                    <TextArea
                        id="description"
                        placeholder={t('app.newApp.appDescriptionPlaceholder')}
                        value={formState.description}
                        style={{ minHeight: 64 }}
                        onChange={(val) => {
                            setFormState({
                                ...formState,
                                description: val,
                            });
                        }}
                    />
                </div>
                {/* <div className="mb-4">
                    <div className="mb-1">
                        <label className="mb-2 text-sm font-normal leading-6 text-neutral-850 cursor-pointer" htmlFor="description">
                            团队
                        </label>
                    </div>
                    <Select
                        value={teamId}
                        placeholder="选择团队"
                        style={{ width: '100%', marginBottom: '12px' }}
                        getPopupContainer={(triggerNode) => triggerNode}
                        onChange={(value) => selectTeam(value)}
                    >
                        {teamDataList.map((option, index) => (
                            <Option key={option.team_id} value={option.team_id}>
                                {option.name}
                            </Option>
                        ))}
                    </Select>
                </div> */}
                <div className="mb-4">
                    <div className="mb-1">
                        <label className="mb-2 text-sm font-normal leading-6 text-neutral-850 cursor-pointer" htmlFor="description">
                            {t('datasetSettings.form.permissions')}
                        </label>
                    </div>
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
            </div>
        </ModalBox>
    );
};

export default AppEditModal;
