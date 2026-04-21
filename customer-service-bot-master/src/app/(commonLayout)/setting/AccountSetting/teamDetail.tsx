'use client';

import { useTranslation } from 'react-i18next';
import { useAppContext } from '@/context/AppContext';
import AddForm from './addForm';
import MemberList from './memberList';
import { useState } from 'react';
type props = {
    parentGroup_id?: string;
    team_id: string;
    title: string;
};
export default function groupTable({ parentGroup_id, team_id, title }: props) {
    const { t } = useTranslation();
    const [visible, setVisible] = useState(false);
    const [addFlag, setAddFlag] = useState(false);
    const [userRole, setUserRole] = useState(false); // 当前用户在团队中的角色
    function onSuccess() {
        setVisible(false);
        setAddFlag(true);
    }
    function onClose() {
        setVisible(false);
        setAddFlag(false);
    }
    const getAdmin = (record) => {
        setUserRole(record);
    };
    return (
        <>
            <MemberList
                title={title}
                team_id={team_id}
                parentGroup_id={parentGroup_id}
                visible={visible}
                addFlag={addFlag}
                onClose={() => setVisible(true)}
                getAdmin={(record) => getAdmin(record)}
            />
            {visible && <AddForm team_id={team_id} parentGroup_id={parentGroup_id} userRole={userRole} onClose={onClose} onSuccess={onSuccess} />}
        </>
    );
}
