'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Input, Message, Radio, Button } from '@arco-design/web-react';
const RadioGroup = Radio.Group;
import { useAppContext } from '@/context/AppContext';
import { teamAddMember, groupAddAdmin } from '@/services/user';
import ModalBox from '@/app/components/Widget/Modal';

type AppEditModalProps = {
    group_id?: string;
    parentGroup_id?: string;
    team_id?: string;
    userRole?: any;
    onSuccess: () => void;
    onClose: () => void;
};

const accountAdd = ({ group_id, parentGroup_id, team_id, userRole, onSuccess, onClose }: AppEditModalProps) => {
    const { t } = useTranslation();
    const { userInfo, selectGoupId } = useAppContext();
    const [formState, setFormState] = useState({
        user_id: '',
        email: '',
        role: '',
    });
    // 创建团队管理员
    const onSaveForm = () => {
        if (!formState.email.trim()) {
            Message.error(t('accountSettings.add.emailPlaceholder'));
            return;
        }

        let groupId = userInfo.is_super_admin ? parentGroup_id : localStorage.getItem('group_id'); // 超管使用选中的，企业管理员用全局的
        teamAddMember({
            group_id: groupId,
            team_id: team_id,
            user_id: formState.user_id,
            user_email: formState.email,
            role: formState.role,
        }).then((res) => {
            Message.success(t('common.api.actionSuccess'));
            onSuccess && onSuccess();
        });
    };
    // 创建企业管理员
    const saveGroup = () => {
        if (!formState.email.trim()) {
            Message.error(t('accountSettings.add.emailPlaceholder'));
            return;
        }
        groupAddAdmin({
            group_id: group_id,
            emails: [formState.email],
        }).then((res) => {
            Message.success(t('common.api.actionSuccess'));
            onSuccess && onSuccess();
        });
    };

    return (
        <ModalBox visible={true} alignCenter={false} onCancel={onClose} className="sm:min-w-[528px]" footer={null}>
            <div className="mb-4 text-base font-bold"> {group_id ? '添加企业管理员' : t('accountSettings.content.addMember')}</div>
            {!group_id && (
                <div className="mb-4">
                    <div className="mb-1">
                        <label className="text-sm font-normal leading-6 text-neutral-850 cursor-pointer" htmlFor="iconAndName">
                            {t('accountSettings.content.name')}
                        </label>
                    </div>
                    <div className="flex items-center justify-between">
                        <Input
                            id="iconAndName"
                            placeholder={t('accountSettings.add.namePlaceholder')}
                            value={formState.user_id}
                            onChange={(val) => {
                                setFormState({
                                    ...formState,
                                    user_id: val,
                                });
                            }}
                        />
                    </div>
                </div>
            )}

            <div className="mb-4">
                <div className="mb-1">
                    <label className="text-sm font-normal leading-6 text-neutral-850 cursor-pointer" htmlFor="iconAndName">
                        {t('accountSettings.content.email')}
                    </label>
                </div>
                <div className="flex items-center justify-between">
                    <Input
                        id="iconAndName"
                        placeholder={t('accountSettings.add.emailPlaceholder')}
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
            {!group_id && (
                <div className="mb-4">
                    <div className="mb-1">
                        <label className="text-sm font-normal leading-6 text-neutral-850 cursor-pointer" htmlFor="iconAndName">
                            {t('accountSettings.content.role')}
                        </label>
                    </div>
                    <div className="flex items-center justify-between">
                        <RadioGroup
                            value={formState.role}
                            onChange={(val) => {
                                setFormState({
                                    ...formState,
                                    role: val,
                                });
                            }}
                        >
                            <Radio value="admin">团队管理员</Radio>
                            {userRole && (
                                <>
                                    <Radio value="operator">运营</Radio>
                                    <Radio value="viewer">成员</Radio>
                                </>
                            )}
                        </RadioGroup>
                    </div>
                </div>
            )}

            <div className="flex justify-center mt-6">
                <Button className="mr-3" onClick={() => onClose()}>
                    {t('accountSettings.content.cancle')}
                </Button>
                {group_id ? (
                    <Button type="primary" onClick={() => saveGroup()}>
                        {t('accountSettings.content.confirm')}
                    </Button>
                ) : (
                    <Button type="primary" onClick={() => onSaveForm()}>
                        {t('accountSettings.content.confirm')}
                    </Button>
                )}
            </div>
        </ModalBox>
    );
};

export default accountAdd;
