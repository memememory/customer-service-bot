import { ModelTypeEnum } from '@/types/model';

export const formatContextSize = (size: number) => {
    const remainder = Math.floor(size / 1000);
    if (remainder < 1) return `${size}`;
    else return `${remainder}K`;
};

export const formatModelType = (modelType: ModelTypeEnum) => {
    if (modelType === ModelTypeEnum.textEmbedding) return 'Text-Embedding';
    if (modelType === ModelTypeEnum.rerank) return 'Rerank';

    return modelType.toLocaleUpperCase();
};
