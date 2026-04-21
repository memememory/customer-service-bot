import React from 'react';
import IconSvg from '@/assets/icons/svg.svg';
import IconSvged from '@/assets/icons/svged.svg';

type ISVGBtnProps = {
    isSVG: boolean;
    setIsSVG: React.Dispatch<React.SetStateAction<boolean>>;
};

const SVGBtn = ({ isSVG, setIsSVG }: ISVGBtnProps) => {
    return (
        <div
            className={'box-border p-0.5 flex items-center justify-center rounded-md bg-white cursor-pointer'}
            onClick={() => {
                setIsSVG((prevIsSVG) => !prevIsSVG);
            }}
        >
            <div className="w-6 h-6 rounded-md hover:bg-gray-50">{isSVG ? <IconSvged /> : <IconSvg />}</div>
        </div>
    );
};

export default SVGBtn;
