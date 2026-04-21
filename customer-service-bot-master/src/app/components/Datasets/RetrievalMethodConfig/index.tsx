import { type FC, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import RadioCard from '@/app/components/Widget/RadioCard';
import { Tag } from '@arco-design/web-react';

import { RETRIEVE_METHOD, RetrievalConfig } from '@/types/app';
import { DEFAULT_WEIGHTED_SCORE, WeightedScoreEnum, RerankingModeEnum } from '@/types/datasets';
import { useDefaultModel } from '@/app/components/ModelProvider/hooks';
import { ModelTypeEnum } from '@/types/model';

import RetrievalParamConfig from '../RetrievalParamConfig';

import IconFolder from '@/assets/icons/folder.svg';
import IconSettings from '@/assets/icons/settings.svg';

type RetrievalMethodConfigProps = {
    disabled?: boolean;
    configValue: RetrievalConfig;
    onChange: (value: RetrievalConfig) => void;
};

const RetrievalMethodConfig: FC<RetrievalMethodConfigProps> = ({ disabled, configValue, onChange }) => {
    const { t } = useTranslation();
    const { data: rerankDefaultModel } = useDefaultModel(ModelTypeEnum.rerank);

    const configParams = useMemo(() => {
        if (!configValue?.reranking_model?.reranking_model_name) {
            return {
                ...configValue,
                reranking_model: {
                    reranking_provider_name: rerankDefaultModel?.provider_name || '',
                    reranking_model_name: rerankDefaultModel?.model || '',
                    reranking_model_id: rerankDefaultModel?.id || '',
                },
                reranking_mode:
                    configValue?.reranking_mode || (rerankDefaultModel ? RerankingModeEnum.RerankingModel : RerankingModeEnum.WeightedScore),
                // weights: configValue?.weights || {
                //     weight_type: WeightedScoreEnum.Customized,
                //     vector_setting: {
                //         vector_weight: DEFAULT_WEIGHTED_SCORE.other.semantic,
                //         embedding_provider_name: '',
                //         embedding_model_name: '',
                //     },
                //     keyword_setting: {
                //         keyword_weight: DEFAULT_WEIGHTED_SCORE.other.keyword,
                //     },
                // },
            };
        }
        return configValue;
    }, [configValue, rerankDefaultModel]);

    useEffect(() => {
        console.log('configParams:', configParams);
    }, [configParams]);

    const HybridSearchTitle = () => (
        <div className="flex items-center">
            <span className="mr-2">{t('dataset.retrieval.hybrid_search.title')}</span>
            {/* <Tag color="blue" size="small" bordered>
                {t('dataset.retrieval.hybrid_search.recommend')}
            </Tag> */}
        </div>
    );

    return (
        <div className="space-y-4">
            <RadioCard
                icon={<IconSettings className="w-5 h-5 fill-primary-500" />}
                title={t('dataset.retrieval.semantic_search.title')}
                description={t('dataset.retrieval.semantic_search.description')}
                isChosen={configParams.search_method === RETRIEVE_METHOD.SEMANTIC}
                disabled={disabled}
                onChosen={() => onChange({ ...configParams, search_method: RETRIEVE_METHOD.SEMANTIC })}
                contentConfig={<RetrievalParamConfig retrievalType={RETRIEVE_METHOD.SEMANTIC} value={configParams} onChange={onChange} />}
            />
            <RadioCard
                icon={<IconFolder className="w-5 h-5" />}
                title={t('dataset.retrieval.full_text_search.title')}
                description={t('dataset.retrieval.full_text_search.description')}
                disabled={disabled}
                isChosen={configParams.search_method === RETRIEVE_METHOD.FULL_TEXT}
                onChosen={() => onChange({ ...configParams, search_method: RETRIEVE_METHOD.FULL_TEXT })}
                contentConfig={<RetrievalParamConfig retrievalType={RETRIEVE_METHOD.FULL_TEXT} value={configParams} onChange={onChange} />}
            />
            <RadioCard
                icon={<IconFolder className="w-5 h-5" />}
                title={<HybridSearchTitle />}
                description={t('dataset.retrieval.hybrid_search.description')}
                disabled={disabled}
                isChosen={configParams.search_method === RETRIEVE_METHOD.HYBRID}
                onChosen={() => onChange({ ...configParams, search_method: RETRIEVE_METHOD.HYBRID })}
                contentConfig={<RetrievalParamConfig retrievalType={RETRIEVE_METHOD.HYBRID} value={configParams} onChange={onChange} />}
            />
        </div>
    );
};

export default RetrievalMethodConfig;
