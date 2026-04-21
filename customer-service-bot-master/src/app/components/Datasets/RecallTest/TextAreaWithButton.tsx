'use client';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Tag } from '@arco-design/web-react';
import Tooltip from '@/app/components/Widget/Tooltip';
import classNames from '@/utils/classnames';
import useRequest from '@/hooks/useRequest';
import { recallTesting } from '@/services/datasets';
import type { RecallTestRecord } from '@/types/datasets';
import type { RetrievalConfig } from '@/types/app';

import style from './style.module.css';

type TextAreaWithButtonIProps = {
    datasetId: string
    onUpdateList: () => void
    setRecallResult: (res: RecallTestRecord[]) => void
    value?: string
    loading: boolean
    setLoading: (v: boolean) => void
    onSubmit?: () => void
    retrievalConfig: RetrievalConfig
    // onClickRetrievalMethod: () => void
    // isEconomy: boolean
}

const TextAreaWithButton = ({
    datasetId,
    onUpdateList,
    setRecallResult,
    setLoading,
    loading,
    value = '',
    onSubmit,
    retrievalConfig,
    // onClickRetrievalMethod,
    // isEconomy,
}: TextAreaWithButtonIProps) => {
    const { t } = useTranslation();
    const [content, setContent] = useState('');

    const { runAsync: runRecallTesting } = useRequest(recallTesting);

    const onChangeContent = (event: any) => {
        setContent(event.target.value);
    }

    const onClickSubmit = async () => {
        setLoading(true);
        try {
            const res = await runRecallTesting({
                datasetId,
                query: content,
                topK: retrievalConfig.top_k,
                score: retrievalConfig.score_threshold,
            })
            const { segments, qas = [] } = res.result;
            const segmentList = segments.map((segment) => ({
                ...segment,
                id: segment.segment_id,
            }));
            const qaList = qas.map((qa) => ({
                ...qa,
                id: qa.qa_id,
            }));
            const list = [...segmentList, ...qaList];
            setRecallResult(list);
            onUpdateList?.();
            onSubmit && onSubmit();
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        setContent(value);
    }, [value]);

    return (
        <div className='relative border border-primary-600 rounded'>
            <div className='pt-2 rounded-tl rounded-tr bg-blue-50'>
                <div className="px-4 pb-2 flex justify-between h-8 items-center">
                    <span className="text-gray-800 font-semibold text-sm">
                        {t('datasetRecallTest.input.title')}
                    </span>
                </div>
                <div className='h-2 rounded-tl rounded-tr bg-white'></div>
            </div>
            <div className='px-4 pb-11'>
                <textarea
                    className={style.textarea}
                    value={content}
                    onChange={onChangeContent}
                    placeholder={t('datasetRecallTest.input.placeholder') as string}
                />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between mx-4 mt-2 mb-2">
                    <Tooltip popupContent={t('datasetRecallTest.input.countWarning') as string}>
                        <Tag
                            className={classNames(
                                content?.length ? '!text-gray-550' : 'opacity-60',
                                content?.length > 200 ? '!text-red-500 !bg-red-100' : ''
                            )}
                        >
                            {content?.length}
                            <span className={classNames('text-gray-300 mx-0.5', content?.length > 200 ? '!text-red-300' : '')}>/</span>
                            200
                        </Tag>
                    </Tooltip>
                    <Button
                        onClick={onClickSubmit}
                        type="primary"
                        loading={loading}
                        disabled={(!content?.length || content?.length > 200)}
                    >
                        {t('datasetRecallTest.input.testBtn')}
                    </Button>
                </div>
            </div>
        </div>
    )
}

export default TextAreaWithButton;