'use client';
import { IconMore } from '@arco-design/web-react/icon';
import Avatar from '@/app/components/Widget/Avatar';
import IconTransfer from '@/app/components/LiveChat/Icons/transfer.svg';
interface HeaderProps {
    name?: string;
    email?: string;
}

const Header: React.FC<HeaderProps> = ({ name = '', email = '' }) => {
    return (
        <div className="flex items-center justify-between h-[66px] px-6 py-[10px] border-b border-gray-200">
            <div className="grow min-w-0 flex items-center">
                {name && <Avatar className="text-neutral-950 border-none bg-primary-600/50 mr-2" size={32} name={name} />}
                <div className="flex flex-col">
                    <div className="text-base font-bold h-6">{name}</div>
                    <div className="text-sm font-normal text-gray-550 h-[22px]">{email}</div>
                </div>
            </div>
            {/* <div className="flex items-center">
                <div className="flex items-center justify-center w-8 h-8 rounded-md hover:bg-gray-150 cursor-pointer transition-all duration-300 ease-in-out">
                    <IconTransfer />
                </div>
                <div className="flex items-center justify-center w-8 h-8 rounded-md hover:bg-gray-150 cursor-pointer transition-all duration-300 ease-in-out">
                    <IconMore className="text-gray-550" />
                </div>
            </div> */}
        </div>
    );
};

export default Header;
