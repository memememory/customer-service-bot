'use client';

import { useCallback, useRef, useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Modal, Input, Message, Select } from '@arco-design/web-react';
const Option = Select.Option;
import Tooltip from '@/app/components/Widget/Tooltip';
import classNames from '@/utils/classnames';

import useRequest from '@/hooks/useRequest';
import { createApp } from '@/services/app';
import { AppInfo, AppMode, AppModesEnum } from '@/types/app';

import { IconQuestionCircle } from '@arco-design/web-react/icon';
import IconRobot from '@/assets/icons/robot.svg';
import PermissionSelector from '@/app/components/Permission/PermissionSelector';
import { DatasetPermission, IndexTechniqueType } from '@/types/datasets';
import { useDatasetDetailContext } from '@/context/DatasetDetailContext';
import type { Member, SelectedMember } from '@/types/common';
import { useAppContext } from '@/context/AppContext';
import { teamList, teamMemberList } from '@/services/user';
import ModalBox from '@/app/components/Widget/Modal';
import './style.css';

const TextArea = Input.TextArea;

type AppCreateModalProps = {
    visible: boolean;
    onSuccess: (appInfo: AppInfo) => void;
    onClose: () => void;
};

const AppCreateModal = ({ visible, onSuccess, onClose }: AppCreateModalProps) => {
    const { t } = useTranslation();
    const { userInfo, selectGoupId, selectTeamId } = useAppContext();
    const [appMode, setAppMode] = useState<AppMode>(AppModesEnum.Chat);

    const { runAsync: submitCreateApp, loading } = useRequest(createApp);
    const [permission, setPermission] = useState(DatasetPermission.ALL_TEAM_MEMBERS);
    const [selectedMemberIds, setSelectedMemberIds] = useState([]);
    const [selectedMembers, setSelectedMembers] = useState<Member[]>([]);
    const [memberList, setMemberList] = useState<Member[]>([]);

    const [teamDataList, setTeamDataList] = useState([]);
    const [teamId, setTeamId] = useState();

    const [formState, setFormState] = useState({
        name: '',
        mode: appMode,
        description: '',
    });

    const onCloseModal = () => {
        onClose && onClose();
    };

    const onSubmitForm = () => {
        let partial_members = [];
        selectedMembers.map((item) => {
            partial_members.push({
                user_id: item.id,
                permission: item.permitType,
            });
        });
        submitCreateApp({
            ...formState,
            group_id: selectGoupId,
            team_id: selectTeamId,
            permission,
            partial_members,
        }).then((res) => {
            Message.success(t('common.api.createSuccess'));
            onSuccess && onSuccess(res);
            onCloseModal();
        });
    };
    useEffect(() => {
        selectTeam();
    }, []);
    const getTeamList = (group_id: string, offset: number, limit: number) => {
        setTeamDataList([]);
        teamList({
            group_id: group_id,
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
        <ModalBox className="w-[528px] rounded-xl" visible={visible} onCancel={onCloseModal} footer={null}>
            <h3 className="mb-4 text-[#252525]  text-base  font-bold">{t('app.newApp.startFromBlank')}</h3>
            <div>
                {/* <div className="mb-4">
                    <div className="mb-1 text-sm font-normal leading-6 text-neutral-850">{t('app.newApp.chatbotType')}</div>
                    <div className="flex gap-2">
                        <div
                            className={classNames(
                                'grow px-4 py-2 border rounded border-gray-100 bg-gray-25 text-gray-700 hover:bg-white hover:shadow-xs hover:border-gray-300 cursor-pointer',
                                appMode === AppModesEnum.Chat &&
                                    'bg-white shadow-xs border-[1.5px] border-primary-600 hover:border-[1.5px] hover:border-primary-600'
                            )}
                            onClick={() => {
                                setAppMode(AppModesEnum.Chat);
                            }}
                        >
                            <div className="flex items-center justify-between text-xs">
                                <div className="h-5 text-sm text-gray-550 font-medium leading-5">{t('app.newApp.basic')}</div>
                                <Tooltip popupContent={t('app.newApp.basicDescription')}>
                                    <IconQuestionCircle style={{ fontSize: '16px', color: '#9ca3af' }} />
                                </Tooltip>
                            </div>
                            <div className="h-5 mt-1 text-gray-500 text-xs leading-5">{t('app.newApp.basicTip')}</div>
                        </div>
                    </div>
                </div> */}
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
            <div className="flex items-center justify-end">
                <Button className="h-8 w-16 rounded-lg" key="cancel" onClick={onCloseModal}>
                    {t('common.operation.cancel')}
                </Button>
                <Button className="h-8 min-w-16 ml-3 rounded-lg" key="submit" type="primary" loading={loading} onClick={onSubmitForm}>
                    {t('common.operation.create')}
                </Button>
            </div>
        </ModalBox>
    );
};

export default AppCreateModal;
