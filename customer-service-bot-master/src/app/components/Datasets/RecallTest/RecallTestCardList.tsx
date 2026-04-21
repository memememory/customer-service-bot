import { useTranslation } from 'react-i18next';
import { useRecallTestContext } from '@/context/RecallTestContext';
import { RecallTestRecord } from '@/types/datasets';
import RecallSectionCard from '@/app/components/Datasets/Detail/RecallSectionCard';
import IconTarget from '@/assets/icons/target.svg';

const RecallTestCardList = () => {
    const { t } = useTranslation();
    const { recallResultList } = useRecallTestContext();

    return (
        <div className="w-1/2 2xl:w-[60%] px-6 py-3 h-full">
            {!recallResultList?.length ? (
                <div className="flex flex-col justify-center items-center h-full">
                    <IconTarget className="!h-14 !w-14 !fill-gray-200" />
                    <div className="text-gray-300 text-sm mt-3">{t('datasetRecallTest.hit.emptyTip')}</div>
                </div>
            ) : (
                <div className="flex flex-col h-full">
                    <h3 className="text-sm font-medium leading-5">{t('datasetRecallTest.hit.title')}</h3>
                    <div className="h-full overflow-y-auto">
                        <div className="grid content-start grow shrink-0 gap-4 pt-4 grid-cols-1 lg:grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3">
                            {recallResultList.map((item: RecallTestRecord, index) => (
                                <RecallSectionCard key={index} record={item} content={item.content || item.question} answer={item.answer} />
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RecallTestCardList;
