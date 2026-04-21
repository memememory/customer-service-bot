import { useTranslation } from 'react-i18next';
import { Checkbox, Dropdown, Button, Menu } from '@arco-design/web-react';
import { IconDown } from '@arco-design/web-react/icon';
import Avatar from '@/app/components/Widget/Avatar';
import Select from '@/app/components/Widget/Select';
import { Check } from '@/app/components/base/icons/src/vender/line/general';
import type { Member, PermitType, UserInfo } from '@/types/common';

export const PermitTypeOptions = ({ width = 120, onClickMenuItem }: { width?: number; onClickMenuItem: (key: string) => void }) => {
    const { t } = useTranslation();
    return (
        <Menu
            className={`w-[${width}px]`}
            onClick={(e) => e.stopPropagation()}
            onClickMenuItem={(key) => {
                onClickMenuItem(key);
            }}
        >
            <Menu.Item key="view">{t('datasetSettings.form.view')}</Menu.Item>
            <Menu.Item key="edit">{t('datasetSettings.form.edit')}</Menu.Item>
        </Menu>
    );
};

export const MemberMeItem = ({ userInfo }: { userInfo: UserInfo }) => {
    const { t } = useTranslation();
    return (
        <div className="pr-2 py-1 flex gap-2 items-center rounded-lg">
            <Checkbox checked={true} className="mr-2" disabled />
            <Avatar name={userInfo.name} className="shrink-0" size={24} />
            <div className="grow">
                <div className="text-[13px] text-gray-700 font-medium leading-[18px] truncate">
                    {userInfo.name}
                    <span className="text-xs text-gray-500 font-normal">{t('datasetSettings.form.me')}</span>
                </div>
                <div className="text-xs text-gray-500 leading-[18px] truncate">{userInfo.email}</div>
            </div>
            <Check className="shrink-0 w-4 h-4 text-primary-600 opacity-30" />
        </div>
    );
};

export const MemberItem = ({
    member,
    checked,
    onClick,
    onSelectPermitType,
}: {
    member: Member;
    checked: boolean;
    onClick: () => void;
    onSelectPermitType: (member: Member, type: PermitType) => void;
}) => {
    return (
        <div className="pr-2 py-1 flex gap-2 items-center rounded-lg hover:bg-gray-100 cursor-pointer" onClick={onClick}>
            <Checkbox checked={checked} className="mr-2" />
            <Avatar name={member.name} className="shrink-0" size={24} />
            <div className="grow">
                <div className="text-[13px] text-gray-700 font-medium leading-[18px] truncate">{member.name}</div>
                <div className="text-xs text-gray-500 leading-[18px] truncate">{member.email}</div>
            </div>
            <Select
                value={member.permitType}
                className="w-[80px] border border-gray-200 bg-white"
                options={[
                    { value: 'view', name: 'View' },
                    { value: 'edit', name: 'Edit' },
                ]}
                size="small"
                onClick={(e) => e.stopPropagation()}
                onSelect={(item, e) => {
                    e.stopPropagation();
                    onSelectPermitType(member, item.value as PermitType);
                }}
            />
        </div>
    );
};
