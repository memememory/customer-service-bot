'use client';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import RecallTestContext from '@/context/RecallTestContext';
import RecallTest from '@/app/components/Datasets/RecallTest';
import RecallTestCardList from '@/app/components/Datasets/RecallTest/RecallTestCardList';

import { RecallTestRecord } from '@/types/datasets';

const Container = () => {
    const { t } = useTranslation();
    const [recallResultList, setRecallResultList] = useState<RecallTestRecord[]>([]);
    return (
        <RecallTestContext.Provider value={{ recallResultList, setRecallResultList }}>
            <div className="flex justify-between h-full overflow-hidden">
                <div className="grow flex flex-col">
                    <div className="py-3 border-b border-gray-200">
                        <h1 className="m-0 text-base font-medium leading-6 text-gray-850">{t('datasetRecallTest.title')}</h1>
                        <p className="mt-1 text-xs font-normal leading-5 text-gray-550">{t('datasetRecallTest.desc')}</p>
                    </div>
                    <div className="grow pt-5 h-full overflow-hidden flex flex-col">
                        <RecallTest />
                    </div>
                </div>
                <RecallTestCardList />
            </div>
        </RecallTestContext.Provider>
    );
};

export default Container;
