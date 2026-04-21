'use client';
import React from 'react';

export enum MediaType {
    mobile = 'mobile',
    tablet = 'tablet',
    pc = 'pc',
}

const useBreakpoints = () => {
    const [width, setWidth] = React.useState(() => {
        // 安全获取初始宽度，避免在某些移动端设备上 globalThis.innerWidth 不可用
        if (typeof window !== 'undefined' && window.innerWidth) {
            return window.innerWidth;
        }
        // 默认为 PC 宽度
        return 1024;
    });
    const media = (() => {
        if (width <= 640) return MediaType.mobile;
        if (width <= 768) return MediaType.tablet;
        return MediaType.pc;
    })();

    React.useEffect(() => {
        if (typeof window === 'undefined') return;

        const handleWindowResize = () => setWidth(window.innerWidth);
        window.addEventListener('resize', handleWindowResize);
        return () => window.removeEventListener('resize', handleWindowResize);
    }, []);

    return media;
};

export default useBreakpoints;
