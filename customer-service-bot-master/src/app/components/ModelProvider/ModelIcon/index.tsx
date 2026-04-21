import type { FC } from 'react';
import type { ProviderModelOption, ModelProvider } from '@/types/model';
// import { useLanguage } from '../hooks'

// import { OpenaiViolet } from '@/app/components/base/icons/src/public/llm'
import IconCubeOutline from '@/assets/icons/cubeOutline.svg';

type ModelIconProps = {
    provider?: ProviderModelOption | ModelProvider;
    modelName?: string;
    className?: string;
};
const ModelIcon: FC<ModelIconProps> = ({ provider, className, modelName }) => {
    // const language = useLanguage()

    // if (provider?.provider === 'openai' && (modelName?.startsWith('gpt-4') || modelName?.includes('4o')))
    //     return <OpenaiViolet className={`w-4 h-4 ${className}`} />

    // if (provider?.icon_small) {
    //     return (
    //         <img
    //             alt='model-icon'
    //             src={`${provider.icon_small[language] || provider.icon_small.en_US}?_token=${localStorage.getItem('console_token')}`}
    //             className={`w-4 h-4 ${className}`}
    //         />
    //     )
    // }

    return (
        <div className={`flex items-center justify-center w-6 h-6 rounded border-[0.5px] border-black/5 bg-gray-50 ${className}`}>
            <IconCubeOutline className="w-3 h-3 fill-gray-400" />
        </div>
    );
};

export default ModelIcon;
