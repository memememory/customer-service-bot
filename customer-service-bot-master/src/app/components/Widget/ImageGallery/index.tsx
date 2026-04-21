'use client';
import type { FC } from 'react';
import React, { useState } from 'react';
import style from './style.module.css';
import cn from '@/utils/classnames';
import ImagePreview from '@/app/components/Widget/ImagePreview';

type Props = {
    srcs: string[];
};

const getWidthStyle = (imgNum: number) => {
    if (imgNum === 1) {
        return {
            maxWidth: '100%',
        };
    }

    if (imgNum === 2 || imgNum === 4) {
        return {
            width: 'calc(50% - 4px)',
        };
    }

    return {
        width: 'calc(33.3333% - 5.3333px)',
    };
};

const ImageGallery: FC<Props> = ({ srcs }) => {
    const [imagePreviewUrl, setImagePreviewUrl] = useState('');

    const imgNum = srcs.length;
    const imgStyle = getWidthStyle(imgNum);
    return (
        <div className={cn(style[`img-${imgNum}`], 'flex flex-wrap')}>
            {/* TODO: support preview */}
            {srcs.map((src, index) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                    key={index}
                    className={style.item}
                    style={imgStyle}
                    src={src}
                    alt=""
                    onClick={() => setImagePreviewUrl(src)}
                    onError={(e) => e.currentTarget.remove()}
                />
            ))}
            {imagePreviewUrl && <ImagePreview url={imagePreviewUrl} title={imagePreviewUrl} onCancel={() => setImagePreviewUrl('')} />}
        </div>
    );
};

export default React.memo(ImageGallery);
