import CopyBtn from '@/app/components/Widget/CopyBtn';
import IconRefresh from '@/app/components/LiveChat/Icons/refresh.svg';
import IconEdit from '@/app/components/LiveChat/Icons/edit.svg';

import IconLike from '@/assets/icons/like.svg';
import IconLikeSolid from '@/assets/icons/likeSolid.svg';
import IconDislike from '@/assets/icons/dislike.svg';
import IconDislikeSolid from '@/assets/icons/dislikeSolid.svg';

const Operation = () => {
    return (
        <div className="flex items-center justify-start gap-x-2">
            <div className="p-1 rounded-md hover:bg-gray-150 cursor-pointer transition-all duration-300 ease-in-out">
                <CopyBtn value="xxx" />
            </div>
            <div className="p-1 rounded-md hover:bg-gray-150 cursor-pointer transition-all duration-300 ease-in-out">
                <IconRefresh className="fill-black/25 hover:fill-black/45" />
            </div>
            <div className="w-[1px] h-4 mx-1 bg-gray-200"></div>
            <div className="p-1 rounded-md hover:bg-gray-150 cursor-pointer transition-all duration-300 ease-in-out">
                <IconLike className="fill-black/25" />
            </div>
            <div className="p-1 rounded-md hover:bg-gray-150 cursor-pointer transition-all duration-300 ease-in-out">
                <IconDislike className="fill-black/25" />
            </div>
            <div className="px-3 py-[3px] flex items-center gap-x-1 h-[28px] bg-gray-75 hover:bg-gray-150 rounded-md cursor-pointer transition-all duration-300 ease-in-out">
                <IconEdit />
                <span className="text-sm font-normal text-gray-550 truncate hover:text-neutral-950 transition-all duration-300 ease-in-out">
                    Add to Editor
                </span>
            </div>
        </div>
    );
};

export default Operation;
