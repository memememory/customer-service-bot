'use client';

import { useState, useRef } from 'react';
import { useMount } from 'ahooks';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import useRequest from '@/hooks/useRequest';
import { useEventEmitterContextContext } from '@/context/EventEmitter';

import { fetchDocImgQasInfo, updateDocImgQas, saveDocImgQas } from '@/services/datasets';
import SideBar from '@/app/components/Datasets/ImageText/SideBar';
import ImageContainer from '@/app/components/Datasets/ImageText/ImageContainer';
import Editor from '@/app/components/Editor';
import { Button, Input, Message } from '@arco-design/web-react';

import { RELOAD_SIDEBAR_EVENT_EMITTER } from '@/app/components/Datasets/ImageText/constants';

const imageTextDetail = () => {
    const { t } = useTranslation();
    const { eventEmitter } = useEventEmitterContextContext();

    const router = useRouter();
    const searchParams = useSearchParams();
    const datasetId = searchParams.get('datasetId');
    const elementId = searchParams.get('elementId');

    const [question, setQuestion] = useState<string>('');
    const [answer, setAnswer] = useState<string>('');

    const { runAsync: getDocImgQasInfo } = useRequest(fetchDocImgQasInfo);

    useMount(async () => {
        const res = await getDocImgQasInfo({ id: elementId });
        setQuestion(res?.doc_img_qa.question);
        setAnswer(res?.doc_img_qa?.answer);
    });

    const onKeyChange = async (id: string) => {
        const currentUrl = new URL(window.location.href);
        currentUrl.searchParams.set('elementId', id); // 修改 id 参数
        router.push(currentUrl.toString()); // 不刷新页面
        const res = await getDocImgQasInfo({ id });
        setQuestion(res?.doc_img_qa.question);
        setAnswer(res?.doc_img_qa?.answer || '');
    };

    const onImageSelect = (src: string) => {
        setAnswer((prevAnswer) => `${prevAnswer}\n![img](${src})`);
    };

    const onContentChange = (content: string) => {
        if (content !== answer) {
            setAnswer(content);
        }
    };

    const { loading: saveLoading, runAsync: saveDoc } = useRequest(updateDocImgQas);
    const { loading: submitLoading, runAsync: submitDoc } = useRequest(saveDocImgQas);

    const runSaveFunc = async (fn) => {
        const params = {
            id: elementId,
            question,
            answer,
        };
        await fn(params);
        Message.success(t('common.api.actionSuccess'));

        eventEmitter?.emit({
            type: RELOAD_SIDEBAR_EVENT_EMITTER,
        } as any);
    };

    const onSave = async () => {
        await runSaveFunc(saveDoc);
    };

    const onSubmit = async () => {
        await runSaveFunc(submitDoc);
    };

    return (
        <div className="flex h-full">
            <SideBar datasetId={datasetId} elementId={elementId} onKeyChange={onKeyChange} />
            <div className="flex flex-col flex-1 ml-2 border-l border-r border-gray-200">
                <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200">
                    <Input
                        style={{ fontSize: '24px', lineHeight: '24px', background: 'none', border: 'none', paddingLeft: 0 }}
                        className="flex-1 h-[32px] focus:border-none"
                        placeholder={t('common.placeholder.input')}
                        value={question || ''}
                        onChange={(value) => setQuestion(value)}
                    />
                    <div className="flex justify-end gap-x-2 ml-2">
                        <Button type="outline" loading={saveLoading} onClick={onSave}>
                            {t('common.operation.save')}
                        </Button>
                        <Button type="primary" loading={submitLoading} onClick={onSubmit}>
                            {t('common.operation.submit')}
                        </Button>
                    </div>
                </div>
                <Editor className="flex-1 overflow-y-scroll" content={answer} onContentChange={onContentChange}></Editor>
            </div>
            <ImageContainer doc_img_qa_id={elementId} onImageSelect={onImageSelect}></ImageContainer>
        </div>
    );
};

export default imageTextDetail;
