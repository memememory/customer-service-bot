'use client';

import { useRef } from 'react';

import { useDatasetDetailContext } from '@/context/DatasetDetailContext';
import SectionList from '@/app/components/Datasets/Detail/SectionList';
import Metadata from './Metadata';

const Container = () => {
    const { fileMoreInfo } = useDatasetDetailContext();
    const containerRef = useRef<HTMLDivElement>(null);
    return (
        <div className="flex justify-between h-full overflow-hidden">
            <div className="grow h-full py-4 pr-4 overflow-y-auto" ref={containerRef}>
                <SectionList containerRef={containerRef} />
            </div>
            <Metadata fileMoreInfo={fileMoreInfo} />
        </div>
    );
};

export default Container;
