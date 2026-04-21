import { useTranslation } from 'react-i18next';

import React, { useMemo, useState, useEffect } from 'react';
import { useDebounceFn } from 'ahooks';
import { Input, Dropdown, Button, Menu, Checkbox, Select } from '@arco-design/web-react';
const Option = Select.Option;
import { RiArrowDownSLine } from '@remixicon/react';
import { IconDown } from '@arco-design/web-react/icon';

import { PortalFollower, PortalFollowerContent, PortalFollowerTrigger } from '@/app/components/Widget/PortalFollower';
import Avatar from '@/app/components/Widget/Avatar';
import { Check } from '@/app/components/base/icons/src/vender/line/general';
import { Users01, UsersPlus } from '@/app/components/base/icons/src/vender/solid/users';
import classNames from '@/utils/classnames';
import { MemberItem, MemberMeItem } from './MemberItem';
import { DatasetPermission } from '@/types/datasets';
import { useAppContext } from '@/context/AppContext';
import type { PermitType, Member, SelectedMember } from '@/types/common';
import { teamList, teamMemberList } from '@/services/user';

export type RoleSelectorProps = {
    disabled?: boolean;
    permission?: string;
    // value: string[];
    value: Member[];
    memberList: Member[];
    onChange: (permission?: DatasetPermission) => void;
    onMemberSelect: (selectedMembers: Member[]) => void;
};

const InputSearch = Input.Search;

const MemberTypeMap = {
    all: 'Team All',
    operator: 'Operator',
    staff: 'Staff',
};

const PermissionSelector = ({ disabled, permission, value, memberList, onChange, onMemberSelect }: RoleSelectorProps) => {
    const { t } = useTranslation();
    const { userInfo, selectGoupId } = useAppContext();
    const [open, setOpen] = useState(false);

    const [localMemberList, setLocalMemberList] = useState(memberList);

    const [keywords, setKeywords] = useState('');
    const [searchKeywords, setSearchKeywords] = useState('');

    const { run: handleSearch } = useDebounceFn(
        () => {
            setSearchKeywords(keywords);
        },
        { wait: 500 }
    );
    const handleKeywordsChange = (value: string) => {
        setKeywords(value);
        handleSearch();
    };

    const selectedMemberIds = useMemo(() => {
        return value.filter((m) => m.id !== userInfo.id).map((m) => m.id);
    }, [value]);
    const selectMember = (member: Member) => {
        if (selectedMemberIds.includes(member.id)) {
            onMemberSelect(value.filter((m) => m.id !== member.id));
        } else {
            member.permitType = 'view';
            const fullMember = localMemberList.find((m) => m.id === member.id);
            onMemberSelect([...value, { ...fullMember! }]);
        }
    };

    const selectPermitType = (member: Member, type: PermitType) => {
        member.permitType = type;
        if (!selectedMemberIds.includes(member.id)) {
            onMemberSelect([...value, { ...member }]);
        } else {
            onMemberSelect(value.map((m) => (m.id === member.id ? { ...m, permitType: type } : m)));
        }
    };

    const onBatchModifyPermission = (type: PermitType) => {
        // 更新已选择的成员的权限类型
        const newMembers = value.map((member) => {
            if (member.id === userInfo.id) {
                return { ...userInfo, permitType: 'edit' as PermitType };
            }
            return { ...member, permitType: type };
        });
        onMemberSelect(newMembers);
        // 更新localMemberList
        const updatedLocalMemberList = localMemberList.map((member) =>
            newMembers.find((m) => m.id === member.id) ? { ...member, permitType: type } : member
        );
        setLocalMemberList(updatedLocalMemberList);
    };

    const selectedMemberString = useMemo(() => {
        return [userInfo, ...localMemberList.filter((member) => member.id !== userInfo.id).filter((member) => selectedMemberIds.includes(member.id))]
            .map((member) => member.name)
            .join(', ');
    }, [userInfo, selectedMemberIds, localMemberList]);
    const showMe = useMemo(() => {
        return userInfo.name.includes(searchKeywords) || userInfo.email.includes(searchKeywords);
    }, [searchKeywords, userInfo]);

    const filteredMemberList = useMemo(() => {
        const filtered = localMemberList.filter(
            (member) =>
                (member.name.includes(searchKeywords) || member.email.includes(searchKeywords)) &&
                member.id !== userInfo.id &&
                ['owner', 'admin', 'editor', 'operator'].includes(member.role)
        );

        return filtered.map((member) => {
            const matchedMember = value.find((v) => v.id === member.id);
            if (matchedMember) {
                return { ...member, permitType: matchedMember.permission };
            }
            return member;
        });
    }, [localMemberList, searchKeywords, userInfo]);

    const [memberType, setMemberType] = useState('all');

    useEffect(() => {
        console.log('filteredMemberList:', filteredMemberList);
    }, [filteredMemberList]);

    const renderMemberTypeList = () => (
        <Menu className="w-[100px]">
            <Menu.Item key="all" onClick={() => setMemberType('all')}>
                Team All
            </Menu.Item>
            <Menu.Item key="operator" onClick={() => setMemberType('operator')}>
                Operator
            </Menu.Item>
            <Menu.Item key="staff" onClick={() => setMemberType('staff')}>
                Staff
            </Menu.Item>
        </Menu>
    );

    const renderPermitTypeList = () => (
        <Menu className="w-[146px]" onClickMenuItem={onBatchModifyPermission}>
            <Menu.Item key="view">View</Menu.Item>
            <Menu.Item key="edit">Edit</Menu.Item>
        </Menu>
    );
    useEffect(() => {
        setLocalMemberList(memberList);
    }, [memberList]);

    return (
        <PortalFollower open={open} onOpenChange={setOpen} placement="bottom-start" offset={4}>
            <div className="relative">
                <PortalFollowerTrigger onClick={() => !disabled && setOpen((v) => !v)} className="block">
                    {permission === DatasetPermission.ONLY_ME && (
                        <div
                            className={classNames(
                                'flex items-center px-3 py-[6px] rounded-lg bg-gray-100 cursor-pointer hover:bg-gray-200',
                                open && 'bg-gray-200',
                                disabled && 'hover:!bg-gray-100 !cursor-default'
                            )}
                        >
                            <Avatar name={userInfo.name} className="shrink-0 mr-2" size={24} />
                            <div className="grow mr-2 text-gray-900 text-sm leading-5">{t('datasetSettings.form.permissionsOnlyMe')}</div>
                            {!disabled && <RiArrowDownSLine className="shrink-0 w-4 h-4 text-gray-700" />}
                        </div>
                    )}
                    {permission === DatasetPermission.ALL_TEAM_MEMBERS && (
                        <div
                            className={classNames(
                                'flex items-center px-3 py-[6px] rounded-lg bg-gray-100 cursor-pointer hover:bg-gray-200',
                                open && 'bg-gray-200'
                            )}
                        >
                            <div className="mr-2 flex items-center justify-center w-6 h-6 rounded-lg bg-[#EEF4FF]">
                                <Users01 className="w-3.5 h-3.5 text-[#444CE7]" />
                            </div>
                            <div className="grow mr-2 text-gray-900 text-sm leading-5">{t('datasetSettings.form.permissionsAllMember')}</div>
                            {!disabled && <RiArrowDownSLine className="shrink-0 w-4 h-4 text-gray-700" />}
                        </div>
                    )}
                    {permission === DatasetPermission.PARTIAL_MEMBERS && (
                        <div
                            className={classNames(
                                'flex items-center px-3 py-[6px] rounded-lg bg-gray-100 cursor-pointer hover:bg-gray-200',
                                open && 'bg-gray-200'
                            )}
                        >
                            <div className="mr-2 flex items-center justify-center w-6 h-6 rounded-lg bg-[#EEF4FF]">
                                <Users01 className="w-3.5 h-3.5 text-[#444CE7]" />
                            </div>
                            <div title={selectedMemberString} className="grow mr-2 text-gray-900 text-sm leading-5 truncate">
                                {selectedMemberString}
                            </div>
                            {!disabled && <RiArrowDownSLine className="shrink-0 w-4 h-4 text-gray-700" />}
                        </div>
                    )}
                </PortalFollowerTrigger>
                <PortalFollowerContent className="z-[1001]">
                    <div className="relative w-[600px] rounded-lg border-[0.5px] bg-white shadow-lg">
                        <div className="p-1">
                            <div
                                className="pl-3 pr-2 py-1 rounded-lg hover:bg-gray-50 cursor-pointer"
                                onClick={() => {
                                    onChange(DatasetPermission.ONLY_ME);
                                    setOpen(false);
                                }}
                            >
                                <div className="flex items-center gap-2">
                                    <Avatar name={userInfo.name} className="shrink-0 mr-2" size={24} />
                                    <div className="grow mr-2 text-gray-900 text-sm leading-5">{t('datasetSettings.form.permissionsOnlyMe')}</div>
                                    {permission === DatasetPermission.ONLY_ME && <Check className="w-4 h-4 text-primary-600" />}
                                </div>
                            </div>
                            <div
                                className="pl-3 pr-2 py-1 rounded-lg hover:bg-gray-50 cursor-pointer"
                                onClick={() => {
                                    onChange(DatasetPermission.ALL_TEAM_MEMBERS);
                                    setOpen(false);
                                }}
                            >
                                <div className="flex items-center gap-2">
                                    <div className="mr-2 flex items-center justify-center w-6 h-6 rounded-lg bg-[#EEF4FF]">
                                        <Users01 className="w-3.5 h-3.5 text-[#444CE7]" />
                                    </div>
                                    <div className="grow mr-2 text-gray-900 text-sm leading-5">{t('datasetSettings.form.permissionsAllMember')}</div>
                                    {permission === DatasetPermission.ALL_TEAM_MEMBERS && <Check className="w-4 h-4 text-primary-600" />}
                                </div>
                            </div>
                            <div
                                className="pl-3 pr-2 py-1 rounded-lg hover:bg-gray-50 cursor-pointer"
                                onClick={() => {
                                    onChange(DatasetPermission.PARTIAL_MEMBERS);
                                    onMemberSelect([
                                        {
                                            ...userInfo,
                                            permitType: 'edit' as PermitType,
                                        },
                                    ]);
                                }}
                            >
                                <div className="flex items-center gap-2">
                                    <div
                                        className={classNames(
                                            'mr-2 flex items-center justify-center w-6 h-6 rounded-lg bg-[#FFF6ED]',
                                            permission === DatasetPermission.PARTIAL_MEMBERS && '!bg-[#EEF4FF]'
                                        )}
                                    >
                                        <UsersPlus
                                            className={classNames(
                                                'w-3.5 h-3.5 text-[#FB6514]',
                                                permission === DatasetPermission.PARTIAL_MEMBERS && '!text-[#444CE7]'
                                            )}
                                        />
                                    </div>
                                    <div className="grow mr-2 text-gray-900 text-sm leading-5">
                                        {t('datasetSettings.form.permissionsInvitedMembers')}
                                    </div>
                                    {permission === DatasetPermission.PARTIAL_MEMBERS && <Check className="w-4 h-4 text-primary-600" />}
                                </div>
                            </div>
                        </div>
                        {permission === DatasetPermission.PARTIAL_MEMBERS && (
                            <div className="max-h-[360px] border-t-[1px] border-gray-100 px-4 py-3">
                                <div className="sticky left-0 top-0 pb-3 bg-white">
                                    <InputSearch value={keywords} onChange={handleKeywordsChange} placeholder={'Enter name or email'} />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <div className="flex items-center justify-between py-1 border-b-[1px] border-gray-100">
                                        <Dropdown
                                            droplist={renderMemberTypeList()}
                                            trigger="click"
                                            position="bl"
                                            getPopupContainer={(triggerNode) => triggerNode}
                                        >
                                            <div className="text-sm !text-gray-550 !rounded-md flex items-center gap-1 cursor-pointer">
                                                <span>{MemberTypeMap[memberType]}</span>
                                                <IconDown />
                                            </div>
                                        </Dropdown>
                                        <Dropdown
                                            droplist={renderPermitTypeList()}
                                            trigger="click"
                                            position="br"
                                            getPopupContainer={(triggerNode) => triggerNode}
                                        >
                                            <Button className="text-sm !text-gray-550 !border !border-gray-200 !rounded-md" type="text">
                                                <span>Add Permission</span>
                                                <IconDown />
                                            </Button>
                                        </Dropdown>
                                    </div>
                                    <div className="overflow-y-auto h-52">
                                        {showMe && <MemberMeItem userInfo={userInfo} />}
                                        {filteredMemberList.map((member, index) => (
                                            <MemberItem
                                                key={index}
                                                member={member}
                                                checked={selectedMemberIds.includes(member.id)}
                                                onClick={() => selectMember(member)}
                                                onSelectPermitType={selectPermitType}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </PortalFollowerContent>
            </div>
        </PortalFollower>
    );
};

export default PermissionSelector;
