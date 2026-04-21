'use client';
import { useState } from 'react';
import { IconDown } from '@arco-design/web-react/icon';
import { PortalFollower, PortalFollowerTrigger, PortalFollowerContent } from '@/app/components/Widget/PortalFollower';
import Divider from '@/app/components/Widget/Divider';

const FilterChannel = () => {
    const [open, setOpen] = useState(false);
    const [type, setType] = useState('All');
    const onClickTrigger = () => {
        setOpen(!open);
    };

    const onClickOption = (type: string) => {
        setOpen(false);
        setType(type);
    };

    const onSwitchBot = (bot: string) => {
        setOpen(false);
        setType(bot);
    };

    const optionCls =
        'h-8 px-2 text-sm font-normal text-neutral-850 leading-8 rounded-md hover:bg-gray-75 cursor-pointer transition-all duration-300 ease-in-out';
    return (
        <PortalFollower placement="bottom-start" open={open} onOpenChange={setOpen} offset={8}>
            <PortalFollowerTrigger onClick={onClickTrigger}>
                <div className="flex items-center justify-between min-w-16 h-full rounded-md p-1 cursor-pointer hover:bg-gray-200 transition-all duration-300 ease-in-out">
                    <span className="text-sm font-normal text-neutral-950 mr-2">5 {type}</span>
                    <IconDown className="w-3 h-3 ml-auto text-gray-550" />
                </div>
            </PortalFollowerTrigger>
            <PortalFollowerContent>
                <div className="w-28 bg-white rounded-md shadow-md">
                    <div className="px-1 pt-2">
                        <div className={optionCls} onClick={() => onClickOption('All')}>
                            All
                        </div>
                        <div className={optionCls} onClick={() => onClickOption('Open')}>
                            Open
                        </div>
                        <div className={optionCls} onClick={() => onClickOption('Closed')}>
                            Closed
                        </div>
                    </div>
                    <Divider />
                    <div className="px-1 pb-2">
                        <div className={optionCls} onClick={() => onSwitchBot('bot1')}>
                            Bot1
                        </div>
                        <div className={optionCls} onClick={() => onSwitchBot('bot2')}>
                            Bot2
                        </div>
                        <div className={optionCls} onClick={() => onSwitchBot('bot3')}>
                            Bot3
                        </div>
                        <div className={optionCls} onClick={() => onSwitchBot('bot4')}>
                            Bot4
                        </div>
                        <div className={optionCls} onClick={() => onSwitchBot('bot5')}>
                            Bot5
                        </div>
                    </div>
                </div>
            </PortalFollowerContent>
        </PortalFollower>
    );
};

export default FilterChannel;
