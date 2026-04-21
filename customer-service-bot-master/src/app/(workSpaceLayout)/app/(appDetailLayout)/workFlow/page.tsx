'use client';
import { useTranslation } from 'react-i18next';
import { memo, useRef, useState, useContext, useEffect } from 'react';
import { useChatDataContext, SAVE_APP_TYPE } from '../chatDataContext';
import { Grid, Message, Spin, Modal } from '@arco-design/web-react'; // 引入 Spin 加载组件
const Row = Grid.Row;
const Col = Grid.Col;
import Prompt from './prompt';
import Tool from './tool';
import Test from './test';
import { fetchAppModelConfig, updateAppModelConfig } from '@/services/app';
import { DEFAULT_AGENT_SETTING, DATASET_DEFAULT, RESPONSE_MODE_DEFAULT } from '@/config';
import { Inputs, ModelConfigResponse } from '@/types/debug';
import { produce } from 'immer';
import { ModelConfig } from '@/types/debug';
import { isEqual } from 'lodash-es';
import { formatLocaleTime } from '@/utils/dayjs';

const VERSION_NOT_MATCH = 1055;
const WorkFlowPage = () => {
    const { t } = useTranslation();
    const { appDetail, saveApp, updateSaveApp, updateAppDetail } = useChatDataContext();
    const [modelConfig, setModelConfig] = useState<any>({});
    const [loading, setLoading] = useState<boolean>(true); // 加载状态标记
    const [version, setVersion] = useState(0); // 版本号
    const lastModelConfig = useRef(null);
    // 获取模型详情
    const getModelDetail = async () => {
        if (!appDetail?.bot_model_config_id) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            const res = await fetchAppModelConfig({
                id: appDetail.bot_model_config_id,
            });

            const modelConfig = {
                ...res,
                configs: {
                    prompt_template: res.pre_prompt || '',
                },
            };
            setModelConfig(modelConfig);
            lastModelConfig.current = modelConfig;
            setVersion(res.version);
        } catch (err) {
            console.error('获取模型详情失败:', err);
            setLoading(false);
            setModelConfig(null);
            lastModelConfig.current = null;
        } finally {
            setLoading(false);
        }
    };

    const saveModelDetail = async (forceUpdate = false) => {
        if (!modelConfig) return;

        if (isEqual(lastModelConfig.current, modelConfig)) {
            if (saveApp === SAVE_APP_TYPE.SAVE_COMMON) {
                Message.info('配置信息暂无变化');
            }
            updateSaveApp(false);
            return;
        }

        try {
            // 将最新modelConfig更新到最新的拷贝上
            lastModelConfig.current = modelConfig;
            let newModelConfig: any = produce(modelConfig, (draft: ModelConfig) => {
                if (saveApp === SAVE_APP_TYPE.PUBLISH) {
                    draft.status = 'normal';
                }
                draft.version = forceUpdate ? 0 : version;
            });
            const res = await updateAppModelConfig(newModelConfig);
            if (res) {
                Message.success(t('common.api.success'));
                setVersion(res.version);
                updateAppDetail({
                    ...appDetail,
                    updated_time: res.updated_time,
                });
            }
        } catch (err: any) {
            console.error('保存模型配置失败:', err);
            if (err.code === VERSION_NOT_MATCH) {
                if (saveApp === SAVE_APP_TYPE.SAVE_TIMER) {
                    Message.info(`【${err.data.updated_by}】正在编辑配置，自动保存失败`);
                } else {
                    Modal.confirm({
                        title: '提示',
                        content: `【${err.data.updated_by}】在${formatLocaleTime(err.data.updated_time)}更新了Agent配置，请确认是否覆盖更新？`,
                        onOk: () => {
                            saveModelDetail(true);
                        },
                    });
                }
            } else {
                Message.error('保存模型配置失败');
            }
        } finally {
            updateSaveApp(false);
        }
    };

    const handleUpdate = (newData: ModelConfig) => {
        console.log(newData);
        setModelConfig(newData);
    };
    const handleToolUpdate = (newData: ModelConfig) => {
        const data = {
            ...newData,
            voice_chat_config: {
                ...newData.voice_chat_config,
                bg_noise: modelConfig.voice_chat_config?.bg_noise,
            },
        };
        setModelConfig(data);
    };

    useEffect(() => {
        getModelDetail();
    }, [appDetail?.bot_model_config_id]); // 依赖 bot_model_config_id 变化，确保配置正确

    useEffect(() => {
        if (saveApp && modelConfig) {
            // 仅当配置已加载时才执行保存
            saveModelDetail();
        }
    }, [saveApp]);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <Spin />
            </div>
        );
    }

    // 配置未加载完成
    if (!modelConfig) {
        return null;
    }

    // 数据加载完成，渲染页面
    return (
        <div className="flex h-full overflow-hidden">
            <div className="min-w-[318px] h-full flex-1 mr-4">
                <Prompt modelConfig={modelConfig} setModelConfig={handleUpdate} />
            </div>
            <div className="h-full w-[565px] flex-shrink-0 mr-4">
                <Tool modelConfig={modelConfig} setModelConfig={handleToolUpdate} />
            </div>
            <div className="h-full w-[565px] flex-shrink-0">
                <Test />
            </div>
        </div>
    );
};

export default WorkFlowPage;
