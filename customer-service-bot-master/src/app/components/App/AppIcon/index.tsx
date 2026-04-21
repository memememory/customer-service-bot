'use client';
import { useState, useRef, useEffect } from 'react';
import { downloadIcon } from '@/services/file';
import Image from 'next/image';

// 基础64编码的空白图片（1x1像素透明图，确保src始终有效）
const BLANK_IMAGE = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';

type Props = {
    url: string;
    width: number;
    height: number;
};

const AppIcon = ({ url, width, height }: Props) => {
    const [imgUrl, setImgUrl] = useState(BLANK_IMAGE);

    const sure = async () => {
        try {
            setImgUrl(BLANK_IMAGE);
            const blob = await downloadIcon(url);
            if (blob) {
                const src = window.URL.createObjectURL(blob);
                setImgUrl(src);
            }
        } catch (error) {
            setImgUrl(BLANK_IMAGE);
        }
    };

    useEffect(() => {
        sure();
    }, [url]);

    return <Image alt="logo" width={width} height={height} src={imgUrl} placeholder="blur" blurDataURL={BLANK_IMAGE} />;
};

export default AppIcon;
