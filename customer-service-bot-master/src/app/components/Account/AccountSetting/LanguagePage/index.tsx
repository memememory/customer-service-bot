'use client';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAppContext } from '@/context/AppContext';
import { useI18n } from '@/context/i18n';
import { languages } from '@/i18n/language';
import { Message } from '@arco-design/web-react';
import SimpleSelect from '@/app/components/Widget/Select/index';
import type { Item } from '@/app/components/Widget/Select/type';

const LanguagePage = () => {
    const { t } = useTranslation();
    const { locale, setLocaleOnClient } = useI18n();

    const { userInfo } = useAppContext();

    const [editing, setEditing] = useState(false);

    const handleSelectLanguage = async (item: Item) => {
        const url = '/account/interface-language';
        const bodyKey = 'interface_language';

        setEditing(true);
        try {
            setLocaleOnClient(item.value.toString());
            Message.success(t('common.actionMsg.modifiedSuccessfully'));
        } catch (e) {
            Message.error((e as Error).message);
        } finally {
            setEditing(false);
        }
    };
    return (
        <div className="flex-1 p-6 mb-8">
            <div className="mb-4 text-sm font-medium text-gray-900">{t('common.language.displayLanguage')}</div>
            <SimpleSelect
                value={locale || userInfo.interface_language}
                options={languages.filter((item) => item.supported)}
                onSelect={(item) => handleSelectLanguage(item)}
                disabled={editing}
            />
        </div>
    );
};

export default LanguagePage;
