import { memo, useCallback, useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useFormatTime } from '@/utils/dayjs';

import { useAppStore } from '@/stores/app';
import classNames from '@/utils/classnames';
import { useGetLanguage } from '@/context/i18n';

import { Button } from '@arco-design/web-react';
import { IconDown, IconPlayCircle, IconRight } from '@arco-design/web-react/icon';
import { PortalFollower, PortalFollowerContent, PortalFollowerTrigger } from '@/app/components/Widget/PortalFollower';
import SuggestedAction from './SuggestedAction';

import { AppModesEnum } from '@/types/app';
import { ModelAndParameter } from '@/app/components/App/Configuration/DebugView/types';
import Frame from './Frame.svg';
import API from './API.svg';
import Publish from './publish.svg';

export type AppPublisherProps = {
    disabled?: boolean;
    publishDisabled?: boolean;
    publishedTime?: string;
    // /** only needed in workflow / chatflow mode */
    // draftUpdatedAt?: number
    // debugWithMultipleModel?: boolean
    // multipleModelConfigs?: ModelAndParameter[]
    // /** modelAndParameter is passed when debugWithMultipleModel is true */
    onPublish?: (modelAndParameter?: ModelAndParameter, flag?: any) => Promise<any> | any;
    onRestore?: () => Promise<any> | any;
    onSave?: () => Promise<any> | any;
    onToggle?: (state: boolean) => void;
    crossAxisOffset?: number;
    // toolPublished?: boolean
    // inputs?: InputVar[]
    onRefreshData?: () => void;
    onClickAPI?: () => void;
    onClickIframe?: () => void;
    botType?: string;
};

const AppPublisher = ({
    disabled = false,
    publishDisabled = false,
    publishedTime,
    // draftUpdatedAt,
    // debugWithMultipleModel = false,
    // multipleModelConfigs = [],
    onPublish,
    onRestore,
    onSave,
    onToggle,
    crossAxisOffset = 0,
    // toolPublished,
    // inputs,
    onRefreshData,
    onClickAPI,
    onClickIframe,
    botType,
}: AppPublisherProps) => {
    const { t } = useTranslation();
    const { formatTimeFromNow } = useFormatTime();
    const [published, setPublished] = useState(false);
    const [open, setOpen] = useState(false);

    const appDetail = useAppStore((state) => state.appDetail);
    // const { app_base_url: appBaseURL = '', access_token: accessToken = '' } = appDetail?.site ?? {};
    const appMode = appDetail?.mode !== AppModesEnum.Completion && appDetail?.mode !== AppModesEnum.Workflow ? AppModesEnum.Chat : appDetail.mode;
    const prefix = process.env.NEXT_PUBLIC_APP_BASE_URL;

    const accessToken = useMemo(() => appDetail?.access_token, [appDetail]);
    const bot_id = useMemo(() => appDetail?.id, [appDetail]);
    const appURL = `${prefix}/${appMode}?accessToken=${accessToken}&bot_id=${bot_id}`;
    const liteChatURL = `${prefix}/liteChat?accessToken=${accessToken}&bot_id=${bot_id}`;
    const voiceURL = `${prefix}/voiceChat?accessToken=${accessToken}&appId=${bot_id}`;
    const publishedAt = useMemo(() => publishedTime, [publishedTime]);

    // const language = useGetLanguage();
    // const formatTimeFromNow = useCallback((time: number) => {
    //     return dayjs(time).locale(language === 'zh_CN' ? 'zh-cn' : language.replace('_', '-')).fromNow()
    // }, [language])

    const handlePublish = async (modelAndParameter?: ModelAndParameter) => {
        try {
            await onPublish?.(modelAndParameter, 'publish');
            setPublished(true);
        } catch (e) {
            setPublished(false);
        }
    };
    //保存修改数据
    const handleSave = () => {
        onSave();
    };

    const handleRestore = useCallback(async () => {
        try {
            await onRestore?.();
            setOpen(false);
        } catch (e) {}
    }, [onRestore]);

    const handleTrigger = useCallback(() => {
        const state = !open;

        if (disabled) {
            setOpen(false);
            return;
        }

        onToggle?.(state);
        setOpen(state);

        if (state) setPublished(false);
    }, [disabled, onToggle, open]);

    return (
        <PortalFollower
            open={open}
            onOpenChange={setOpen}
            placement="bottom-end"
            offset={{
                mainAxis: 4,
                crossAxis: crossAxisOffset,
            }}
        >
            <PortalFollowerTrigger onClick={handleTrigger}>
                <Button type="primary" className={'rounded-md w-20'}>
                    <span>{t('workflow.common.publish')}</span>
                    <IconDown />
                </Button>
            </PortalFollowerTrigger>
            <PortalFollowerContent className="z-[20]">
                <div className="w-[332px] rounded-xl  bg-white shadow-xl p-4">
                    <div className="pb-3">
                        <div className="flex items-center h-6 text-xs font-medium text-gray-550 uppercase">
                            {publishedAt ? t('workflow.common.latestPublished') : t('workflow.common.currentDraftUnpublished')}
                        </div>
                        <div className="flex justify-between items-center my-[8px]">
                            <div className="flex items-center text-[13px] font-medium text-gray-850">
                                {t('workflow.common.publishedAt')} {formatTimeFromNow(publishedAt)}
                            </div>
                            {botType !== 'audio' && (
                                <Button
                                    className={classNames('!px-2 !h-[22px] !leading-[18px]', published && 'text-primary-300 border-gray-100')}
                                    type="outline"
                                    size="small"
                                    onClick={handleRestore}
                                    disabled={published}
                                >
                                    {t('workflow.common.restore')}
                                </Button>
                            )}
                        </div>
                        {/* <Button type="primary" className="w-full" onClick={() => handlePublish()} disabled={publishDisabled || published}>
                            {published ? t('workflow.common.published') : publishedAt ? t('workflow.common.update') : t('workflow.common.publish')}
                        </Button> */}
                        <Button
                            type="primary"
                            className="w-full flex justify-center items-center rounded-lg"
                            onClick={() => handlePublish()}
                            disabled={publishDisabled || published}
                        >
                            {t('workflow.common.publish')}
                            {t('workflow.common.update')} <Publish />
                        </Button>
                    </div>
                    <div className="pt-3 border-t-[1px] border-gray-200 space-y-1">
                        {botType === 'audio' && (
                            <SuggestedAction link={voiceURL} icon={<IconRight className="w-4" />}>
                                {t('workflow.common.runApp')}
                            </SuggestedAction>
                            // <div
                            //     className="flex justify-between items-center px-4 h-8 mb-1 bg-[#F7F8FA] hover:bg-gray-150 rounded-lg"
                            //     onClick={onClickIframe}
                            // >
                            //     <div className="flex justify-between items-center ">
                            //         <Frame className="w-4" />
                            //         <span className="leading-5 ml-2 text-[#252525]">嵌入网站</span>
                            //     </div>
                            //     <IconRight />
                            // </div>
                        )}
                        {botType === 'audio' && (
                            <SuggestedAction onClick={onClickAPI} icon={<IconRight className="w-4" />} target="_self">
                                {t('workflow.common.accessAPIReference')}
                            </SuggestedAction>
                            // <div
                            //     className="flex justify-between items-center px-4 h-8 mb-1 bg-[#F7F8FA]  hover:bg-gray-150 rounded-lg"
                            //     onClick={onClickAPI}
                            // >
                            //     <div className="flex justify-between items-center ">
                            //         <API />
                            //         <span className="leading-5 ml-2 text-[#252525]">{t('workflow.common.accessAPIReference')}</span>
                            //     </div>
                            //     <IconRight />
                            // </div>
                        )}
                        {botType !== 'audio' && (
                            <>
                                <SuggestedAction link={appURL} icon={<IconRight />}>
                                    {t('workflow.common.runApp')}
                                </SuggestedAction>
                                <SuggestedAction link={liteChatURL} icon={<IconRight />}>
                                    Lite Chat
                                </SuggestedAction>
                            </>
                        )}
                    </div>
                </div>
            </PortalFollowerContent>
        </PortalFollower>
    );
};

export default memo(AppPublisher);
