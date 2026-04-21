'use client';

import { useRef } from 'react';

import ImageTextList from './List';

const ImageTextPage = () => {
    const containerRef = useRef<HTMLDivElement>(null);

    return (
        <div className="h-full overflow-auto" ref={containerRef}>
            <ImageTextList containerRef={containerRef} />
        </div>
    );
};

export default ImageTextPage;
