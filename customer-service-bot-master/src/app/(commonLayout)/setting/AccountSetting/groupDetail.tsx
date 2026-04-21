'use client';

import { useTranslation } from 'react-i18next';
import { useAppContext } from '@/context/AppContext';
import AddForm from './addForm';
import MemberList from './memberList';
import { useState } from 'react';

type props = {
    group_id: string;
    title: string;
    openAddTeam: () => void;
};

export default function groupTable({ group_id, title, openAddTeam }: props) {
    const { t } = useTranslation();
    const [visible, setVisible] = useState(false);
    const [addFlag, setAddFlag] = useState(false);
    function onSuccess() {
        setVisible(false);
        setAddFlag(true);
    }
    function onClose() {
        setVisible(false);
        setAddFlag(false);
    }

    return (
        <>
            <MemberList
                title={title}
                group_id={group_id}
                visible={visible}
                addFlag={addFlag}
                onClose={() => setVisible(true)}
                addTeam={() => openAddTeam()}
            />
            {visible && <AddForm group_id={group_id} onClose={onClose} onSuccess={onSuccess} />}
        </>
    );
}
