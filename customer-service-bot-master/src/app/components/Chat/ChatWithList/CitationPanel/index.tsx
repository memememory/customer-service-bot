import type { FC } from 'react';
import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { Skeleton } from '@arco-design/web-react';
import { getFileExt } from '@/utils';
import { formatLocaleTime } from '@/utils/dayjs';
import { Collapse } from '@arco-design/web-react';
import CollapseCard from '@/app/components/Widget/CollapseCard';
import CollapseCardItem from '@/app/components/Widget/CollapseCard/CollapseCardItem';
import Markdown from '@/app/components/Widget/Markdown';
import type { ChatItem } from '@/app/components/Chat/types';
import type { CitationItem } from '@/app/components/Chat/ChatBox/type';
import TypeIcon from '@/app/components/Widget/Icons/TypeIcon';
import IconLink from '@/assets/icons/link.svg';

const CollapseItem = Collapse.Item;

type CitationPanelProps = {
    data?: CitationItem[];
    isResponding?: boolean;
};

const CitationPanel: FC<CitationPanelProps> = ({ data, isResponding }) => {
    const { t } = useTranslation();
    const onChange = (key: string) => {
        console.log('key:', key);
    };
    const resources = data || [];
    return (
        <div className="w-[400px] border-l border-gray-100 bg-gray-75/70 shrink-0">
            <Skeleton className="px-4 py-8" animation={true} loading={isResponding}>
                <div className="flex flex-col h-full">
                    <div className="flex items-center justify-between shrink-0 h-16 px-4 border-b-[0.5px] border-gray-100 bg-white">
                        <div className="flex items-center">
                            <span className="mr-[10px] text-sm font-medium text-neutral-950">{t('share.chat.citation.title')}</span>
                            <div className="w-4 h-4 mr-1">
                                <IconLink />
                            </div>
                            <span className="text-xs text-gray-550">{t('share.chat.citation.citationTotal', { num: resources?.length })}</span>
                        </div>
                    </div>
                    <div className="p-4 grow overflow-y-auto space-y-4">
                        {resources?.map((item, index) => (
                            <CollapseCard key={index} onChange={onChange} defaultActiveKey={`${index}`}>
                                <CollapseCardItem
                                    header={
                                        <div className="flex items-center gap-2">
                                            <TypeIcon type={getFileExt(item.doc_name)} size="md" />
                                            <div className="text-sm text-neutral-950 truncate" title={item.doc_name}>
                                                {item.doc_name}
                                            </div>
                                        </div>
                                    }
                                    name={`${index}`}
                                >
                                    <Markdown className="h-[250px] overflow-y-auto" content={item.content} />
                                    <div className="flex items-center justify-between mt-3">
                                        <div className="text-xs text-gray-550">
                                            {t('share.chat.citation.updatedTime')} {formatLocaleTime(item.updated_time)}
                                        </div>
                                    </div>
                                </CollapseCardItem>
                            </CollapseCard>
                        ))}
                    </div>
                </div>
            </Skeleton>
        </div>
    );
};

export default memo(CitationPanel);
