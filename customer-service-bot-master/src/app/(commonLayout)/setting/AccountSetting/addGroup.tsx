'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Input, Message, Radio, Button } from '@arco-design/web-react';
import ModalBox from '@/app/components/Widget/Modal';
const RadioGroup = Radio.Group;
import { useAppContext } from '@/context/AppContext';
import { updateApp } from '@/services/app';
import { AppInfo } from '@/types/app';
import { teamCreate, groupCreate } from '@/services/user';
const TextArea = Input.TextArea;

type AppEditModalProps = {
    group_id?: string;
    source: string;
    onSuccess: () => void;
    onClose: () => void;
};

const AddGroup = ({ group_id, source, onSuccess, onClose }: AppEditModalProps) => {
    const { t } = useTranslation();
    const { userInfo } = useAppContext();
    const [formState, setFormState] = useState({
        name: '',
        email: '',
        desc: '',
    });

    const onCloseModal = () => {
        onClose && onClose();
    };

    const saveTeam = () => {
        if (!formState.name.trim()) {
            Message.error(t('app.newApp.nameRequired'));
            return;
        }
        let groupId = userInfo.is_super_admin ? group_id : localStorage.getItem('group_id'); // 超管使用选中的，企业管理员用全局的
        teamCreate({
            group_id: groupId,
            name: formState.name,
            user_email: formState.email,
            desc: formState.desc,
        }).then((res) => {
            onSuccess && onSuccess();
        });
    };
    const saveGroup = () => {
        if (!formState.name.trim()) {
            Message.error(t('app.newApp.nameRequired'));
            return;
        }
        groupCreate({
            group_name: formState.name,
            group_admin_email: formState.email,
            desc: formState.desc,
        }).then((res) => {
            Message.success(t('common.api.actionSuccess'));
            onSuccess && onSuccess();
        });
    };

    return (
        <ModalBox visible={true} alignCenter={false} onCancel={onClose} className="sm:min-w-[528px]" footer={null}>
            <div className="mb-4 text-base font-bold">
                {' '}
                {source === 'addGroup' ? t('accountSettings.add.addCompany') : t('accountSettings.add.addTeam')}{' '}
            </div>
            <div className="mb-4">
                <div className="mb-1">
                    <label className="text-sm font-normal leading-6 text-neutral-850 cursor-pointer" htmlFor="iconAndName">
                        {source === 'addGroup' ? '企业名称' : '团队名称'}
                    </label>
                </div>
                <div className="flex items-center justify-between">
                    <Input
                        id="Name"
                        placeholder={
                            source === 'addGroup' ? t('accountSettings.add.addCompanyPlaceholder') : t('accountSettings.add.addTeamPlaceholder')
                        }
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
                    <label className="text-sm font-normal leading-6 text-neutral-850 cursor-pointer" htmlFor="iconAndName">
                        {t('accountSettings.add.adminEmail')}
                    </label>
                </div>
                <div className="flex items-center justify-between">
                    <Input
                        id="Email"
                        placeholder={t('accountSettings.add.adminEmailPlaceholder')}
                        value={formState.email}
                        onChange={(val) => {
                            setFormState({
                                ...formState,
                                email: val,
                            });
                        }}
                    />
                </div>
            </div>
            <div className="mb-4">
                <div className="mb-1">
                    <label className="text-sm font-normal leading-6 text-neutral-850 cursor-pointer" htmlFor="iconAndName">
                        {t('accountSettings.add.desc')}
                    </label>
                </div>
                <div className="flex items-center justify-between">
                    <TextArea
                        id="description"
                        placeholder={t('accountSettings.add.descPlaceholder')}
                        style={{ minHeight: 64 }}
                        onChange={(val) => {
                            setFormState({
                                ...formState,
                                desc: val,
                            });
                        }}
                    />
                </div>
            </div>

            <div className="flex justify-center mt-6">
                <Button className="mr-3" onClick={() => onClose()}>
                    {t('accountSettings.content.cancle')}
                </Button>
                {source === 'addGroup' ? (
                    <Button type="primary" onClick={() => saveGroup()}>
                        {t('accountSettings.content.confirm')}
                    </Button>
                ) : (
                    <Button type="primary" onClick={() => saveTeam()}>
                        {t('accountSettings.content.confirm')}
                    </Button>
                )}
            </div>
        </ModalBox>
    );
};

export default AddGroup;
