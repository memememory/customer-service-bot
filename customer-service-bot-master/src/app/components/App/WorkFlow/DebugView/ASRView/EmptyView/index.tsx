import { memo } from 'react';
import Mic from '@/assets/logo/mic.png';
import Image from 'next/image';

const EmptyView = () => {
    return (
        <div className="w-full h-full flex items-center justify-center">
            <div className="flex flex-col items-center justify-center">
                <Image src={Mic} alt="logo" className="w-12 h-12" priority={true} />
                {/* <span className="text-[#C9CDD4] text-sm">Test your agent</span> */}
            </div>
        </div>
    );
};

export default memo(EmptyView);
