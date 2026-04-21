import { FC, useState } from 'react';
import { useTranslation } from 'react-i18next';
import classNames from '@/utils/classnames';
import { useMount } from 'ahooks';
import { getFileSize } from '@/utils';
import useRequest from '@/hooks/useRequest';
import { FileMoreInfoResponse } from '@/types/file';
import { formatLocaleTime } from '@/utils/dayjs';
import { useKnowledge } from '@/hooks/useKnowledge';

import style from './style.module.css';

type DetailMetadataProps = {
    fileMoreInfo: FileMoreInfoResponse;
};

const DetailMetadata: FC<DetailMetadataProps> = ({ fileMoreInfo }) => {
    const { t } = useTranslation();

    const { formatRuleMode, formatFileSource } = useKnowledge();

    // const { runAsync: getFileMoreInfo } = useRequest(queryFileMoreInfo);
    // const [fileMoreInfo, setFileMoreInfo] = useState<FileMoreInfoResponse | null>(null);

    const fieldPrefix = 'datasetDocuments.metadata.field';

    return (
        <div className={style.metaMain}>
            <div className={style.metaTitle}>{t('datasetDocuments.metadata.title')}</div>
            <div className={style.metaDesc}>{t('datasetDocuments.metadata.desc')}</div>
            <div className="p-6"></div>
            <div className={style.metaFieldBox}>
                <div className={style.fieldInfo}>
                    <div className={style.fieldLabel}>{t(`${fieldPrefix}.originInfo.originalFilename`)}</div>
                    <div
                        className={style.fieldValue}
                        title={`${fileMoreInfo?.basic_info?.name}.${fileMoreInfo?.basic_info?.ext}`}
                    >
                        {fileMoreInfo?.basic_info?.name}.{fileMoreInfo?.basic_info?.ext}
                    </div>
                </div>
                <div className={style.fieldInfo}>
                    <div className={style.fieldLabel}>{t(`${fieldPrefix}.originInfo.originalFileSize`)}</div>
                    <div className={style.fieldValue}>{getFileSize(fileMoreInfo?.basic_info?.size)}</div>
                </div>
                <div className={style.fieldInfo}>
                    <div className={style.fieldLabel}>{t(`${fieldPrefix}.originInfo.uploadDate`)}</div>
                    <div className={style.fieldValue}>{formatLocaleTime(fileMoreInfo?.basic_info?.created_time)}</div>
                </div>
                <div className={style.fieldInfo}>
                    <div className={style.fieldLabel}>{t(`${fieldPrefix}.originInfo.lastUpdateDate`)}</div>
                    <div className={style.fieldValue}>{formatLocaleTime(fileMoreInfo?.basic_info?.updated_time)}</div>
                </div>
                <div className={style.fieldInfo}>
                    <div className={style.fieldLabel}>{t(`${fieldPrefix}.originInfo.source`)}</div>
                    <div className={style.fieldValue}>{formatFileSource(fileMoreInfo?.basic_info?.source)}</div>
                </div>
            </div>
            <div className={classNames(style.metaTitle, 'mt-6')}>
                {t('datasetDocuments.metadata.type.technicalParameters')}
            </div>
            <div className={style.metaFieldBox}>
                <div className={style.fieldInfo}>
                    <div className={style.fieldLabel}>
                        {t(`${fieldPrefix}.technicalParameters.segmentSpecification`)}
                    </div>
                    <div className={style.fieldValue}>{formatRuleMode(fileMoreInfo?.tech_info?.segment_rule)}</div>
                </div>
                <div className={style.fieldInfo}>
                    <div className={style.fieldLabel}>{t(`${fieldPrefix}.technicalParameters.segmentLength`)}</div>
                    <div className={style.fieldValue}>{fileMoreInfo?.tech_info?.paragraph_length}</div>
                </div>
                <div className={style.fieldInfo}>
                    <div className={style.fieldLabel}>{t(`${fieldPrefix}.technicalParameters.avgParagraphLength`)}</div>
                    <div className={style.fieldValue}>
                        {fileMoreInfo?.tech_info?.average_paragraph_length} characters
                    </div>
                </div>
                <div className={style.fieldInfo}>
                    <div className={style.fieldLabel}>{t(`${fieldPrefix}.technicalParameters.paragraphs`)}</div>
                    <div className={style.fieldValue}>{fileMoreInfo?.tech_info?.paragraph_num} paragraphs</div>
                </div>
                <div className={style.fieldInfo}>
                    <div className={style.fieldLabel}>{t(`${fieldPrefix}.technicalParameters.hitCount`)}</div>
                    <div className={style.fieldValue}>{fileMoreInfo?.tech_info?.recall_num}</div>
                </div>
                <div className={style.fieldInfo}>
                    <div className={style.fieldLabel}>{t(`${fieldPrefix}.technicalParameters.embeddingTime`)}</div>
                    <div className={style.fieldValue}>{fileMoreInfo?.tech_info?.recall_duration} sec</div>
                </div>
                <div className={style.fieldInfo}>
                    <div className={style.fieldLabel}>{t(`${fieldPrefix}.technicalParameters.embeddedSpend`)}</div>
                    <div className={style.fieldValue}>{fileMoreInfo?.tech_info?.recall_tokens} tokens</div>
                </div>
            </div>
        </div>
    );
};

export default DetailMetadata;
