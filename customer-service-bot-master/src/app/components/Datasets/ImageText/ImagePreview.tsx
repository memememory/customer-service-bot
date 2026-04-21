'use client';

import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, Skeleton, Empty } from '@arco-design/web-react';
import Tooltip from '@/app/components/Widget/Tooltip';
import { IconToLeft } from '@arco-design/web-react/icon';

import type { ImageInfo } from '@/types/datasets';

import classNames from '@/utils/classnames';
import './style.css';

type ImagePreviewProps = {
    className?: string;
    containerRef?: React.RefObject<HTMLDivElement>;
    images: ImageInfo[];
    onImageSelect?: (src: string) => void;
};

const ImagePreview: FC<ImagePreviewProps> = ({ className, containerRef, images, onImageSelect }) => {
    const { t } = useTranslation();

    const imageSize = { width: 130, height: 140 };

    if (!images?.length) return <Empty />;

    return (
        <div className={classNames(className, 'overflow-y-auto')} ref={containerRef}>
            <Image.PreviewGroup infinite>
                <div className="grid grid-cols-2 gap-2">
                    {images?.map((img, index) => (
                        <div
                            key={index}
                            style={{
                                borderRadius: '8px',
                                overflow: 'hidden',
                                border: 'solid 1px #E5E6EB',
                            }}
                        >
                            <Image
                                className="doc-image"
                                {...imageSize}
                                src={img.image_url}
                                lazyload={{ threshold: 0.5 }}
                                actions={[
                                    <Tooltip key="1" popupContent={t('datasetImageText.detail.preview.image.insert')}>
                                        <button
                                            className="image-demo-action-item"
                                            onClick={(e) => {
                                                onImageSelect && onImageSelect(img.image_url);
                                            }}
                                        >
                                            <IconToLeft />
                                        </button>
                                    </Tooltip>,
                                ]}
                                loader={<Skeleton image={{ style: imageSize }} text={false} animation />}
                            />
                        </div>
                    ))}
                </div>
            </Image.PreviewGroup>
        </div>
    );
};

export default ImagePreview;
