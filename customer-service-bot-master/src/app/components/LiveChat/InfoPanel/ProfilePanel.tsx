import { useState, useEffect, useRef, useContext } from 'react';
import classNames from '@/utils/classnames';

import { Tag } from '@arco-design/web-react';
import IconUser from '@/app/components/LiveChat/Icons/user.svg';
import IconGender from '@/app/components/LiveChat/Icons/gender.svg';
import IconPhone from '@/app/components/LiveChat/Icons/phone.svg';
import IconEmail from '@/app/components/LiveChat/Icons/email.svg';
import IconUserID from '@/app/components/LiveChat/Icons/id.svg';
import IconUserGroup from '@/app/components/LiveChat/Icons/userGroup.svg';
import { ChatDataContext } from '../ChatWrapper';

const ProfilePanel = () => {
    const { chatData, selectedId } = useContext(ChatDataContext);
    const info = selectedId !== null ? chatData.find((item) => item.user_id + '&' + item.bot_id === selectedId) : {};
    return (
        <div className="flex flex-col gap-y-9 h-full px-6 pt-4">
            <div className="grow font-['SourceHanSansCN-Regular']">
                <div className="mb-4 flex items-center justify-between">
                    <div className="text-base font-bold leading-6">Main information</div>
                </div>
                <div className="mb-4 text-base font-bold leading-6"></div>
                <div className="flex flex-col gap-y-3">
                    <div className="flex items-start font-normal">
                        <div className="flex-shrink-0 flex items-center">
                            <IconUser />
                            <div className="ml-2 w-[100px] text-sm text-gray-550">User Name</div>
                        </div>
                        <div className="text-sm break-all">{info?.user_name}</div>
                    </div>
                    <div className="flex items-start font-normal">
                        <div className="flex-shrink-0 flex  items-center">
                            <IconUserID className="w-4 h-4" />
                            <div className="ml-2 w-[100px] text-sm text-gray-550">User ID</div>
                        </div>
                        <div className=" text-sm break-all">{info?.user_id}</div>
                    </div>
                    <div className="flex items-start font-normal">
                        <div className="flex-shrink-0 flex  items-center">
                            <IconUserGroup className="w-4 h-4" />
                            <div className="ml-2 w-[100px] text-sm text-gray-550">Bot Name</div>
                        </div>
                        <div className="text-sm break-all">{info?.bot_name}</div>
                    </div>
                    <div className="flex items-start font-normal">
                        <div className="flex-shrink-0 flex  items-center">
                            <IconUserGroup className="w-4 h-4" />
                            <div className="ml-2 w-[100px] text-sm text-gray-550">Bot ID</div>
                        </div>
                        <div className="text-sm break-all">{info?.bot_id}</div>
                    </div>
                    {/* <div className="flex items-center font-normal">
                        <IconGender />
                        <div className="ml-2 w-[70px] text-sm text-gray-550">Gender</div>
                        <div className="ml-9 text-sm">{info.phone}</div>
                    </div> */}
                    {/* <div className="flex items-center font-normal">
                        <IconPhone />
                        <div className="ml-2 w-[70px] text-sm text-gray-550">Phone</div>
                        <div className="ml-9 text-sm">{info.phone}</div>
                    </div>
                    <div className="flex items-center font-normal">
                        <IconEmail />
                        <div className="ml-2 w-[70px] text-sm text-gray-550">Email</div>
                        <div className="ml-9 text-sm">{info.email}</div>
                    </div>
                    <div className="flex items-center font-normal">
                        <IconUserGroup className="w-4 h-4" />
                        <div className="ml-2 w-[70px] text-sm text-gray-550">User Type</div>
                        <div className="ml-9 text-sm">Visitor</div>
                    </div> */}
                </div>
            </div>
            {/* <div className="grow font-['Roboto']">
                <div className="mb-4 flex items-center justify-between">
                    <div className="text-base font-bold leading-6">Tags</div>
                    <div className="flex items-center px-2 text-primary-600 rounded-md hover:bg-gray-150 transition-all duration-300 ease-in-out cursor-pointer">
                        <span className="text-lg">+</span>
                        <span className="ml-2">Add</span>
                    </div>
                </div>
                <div className="flex flex-wrap gap-2 w-full">
                    <Tag closable color="#F0F5FF" style={{ color: '#2563EB', borderRadius: '6px' }}>
                        Unsatisfied high Interest
                    </Tag>
                    <Tag closable color="#F0F5FF" style={{ color: '#2563EB', borderRadius: '6px' }}>
                        1 Property
                    </Tag>
                    <Tag closable color="#F0F5FF" style={{ color: '#2563EB', borderRadius: '6px' }}>
                        Demand $0~100K
                    </Tag>
                    <Tag closable color="#F0F5FF" style={{ color: '#2563EB', borderRadius: '6px' }}>
                        Used similar products
                    </Tag>
                    <Tag closable color="#F0F5FF" style={{ color: '#2563EB', borderRadius: '6px' }}>
                        Low credit limit
                    </Tag>
                    <Tag closable color="#E0F8F0" style={{ color: '#2A9976', borderRadius: '6px' }}>
                        Willing to answer
                    </Tag>
                </div>
            </div>
            <div className="grow font-['Roboto'] flex flex-col min-h-0">
                <div className="mb-4 flex items-center justify-between">
                    <div className="text-base font-bold leading-6">
                        <span>Service Record</span>
                        <span className="ml-2 font-normal text-xs text-slate-400">5</span>
                    </div>
                </div>
                <div className="flex flex-col gap-y-4 overflow-y-auto flex-1">
                    <div className="flex flex-col pb-2 gap-y-1 w-full border-b border-gray-200">
                        <div className="flex items-center w-full h-[22px]">
                            <div className="text-sm font-bold">Agent Name1</div>
                            <div className="text-xs text-black/50 ml-2">Started 3 minutes ago</div>
                            <div className={classNames('text-xs ml-auto px-[10px] py-[2px] rounded-full', 'text-emerald-400 bg-emerald-50')}>
                                Ongoing
                            </div>
                        </div>
                        <div className="text-sm leading-[1.5] text-gray-550">Borrowed successfully and settled.</div>
                    </div>
                    <div className="flex flex-col pb-2 gap-y-1 w-full border-b border-gray-200">
                        <div className="flex items-center w-full h-[22px]">
                            <div className="text-sm font-bold">Agent Name2</div>
                            <div className="text-xs text-black/50 ml-2">Started 3 minutes ago</div>
                            <div className={classNames('text-xs ml-auto px-[10px] py-[2px] rounded-full', 'text-primary-600 bg-sky-50')}>Open</div>
                        </div>
                        <div className="text-sm leading-[1.5] text-gray-550">Verified eligibility for a loan.</div>
                    </div>
                    <div className="flex flex-col pb-2 gap-y-1 w-full border-b border-gray-200">
                        <div className="flex items-center w-full h-[22px]">
                            <div className="text-sm font-bold">Agent Name3</div>
                            <div className="text-xs text-black/50 ml-2">2024-12-20 10:00</div>
                            <div className={classNames('text-xs ml-auto px-[10px] py-[2px] rounded-full', 'text-primary-600 bg-sky-50')}>Open</div>
                        </div>
                        <div className="text-sm leading-[1.5] text-gray-550">Inquire about borrowing limit and interest rate.</div>
                    </div>
                    <div className="flex flex-col pb-2 gap-y-1 w-full border-b border-gray-200">
                        <div className="flex items-center w-full h-[22px]">
                            <div className="text-sm font-bold">Agent Name4</div>
                            <div className="text-xs text-black/50 ml-2">2024-12-15 10:00</div>
                            <div className={classNames('text-xs ml-auto px-[10px] py-[2px] rounded-full', 'text-primary-600 bg-sky-50')}>Open</div>
                        </div>
                        <div className="text-sm leading-[1.5] text-gray-550">Busy and can't take the call.</div>
                    </div>
                    <div className="flex flex-col pb-2 gap-y-1 w-full border-b border-gray-200">
                        <div className="flex items-center w-full h-[22px]">
                            <div className="text-sm font-bold">Agent Name5</div>
                            <div className="text-xs text-black/50 ml-2">2024-12-01 10:00</div>
                            <div className={classNames('text-xs ml-auto px-[10px] py-[2px] rounded-full', 'text-primary-600 bg-sky-50')}>Open</div>
                        </div>
                        <div className="text-sm leading-[1.5] text-gray-550">Has a need for funds.</div>
                    </div>
                    <div className="flex flex-col pb-2 gap-y-1 w-full border-b border-gray-200">
                        <div className="flex items-center w-full h-[22px]">
                            <div className="text-sm font-bold">Agent Name6</div>
                            <div className="text-xs text-black/50 ml-2">2024-11-20 10:00</div>
                            <div className={classNames('text-xs ml-auto px-[10px] py-[2px] rounded-full', 'text-primary-600 bg-sky-50')}>Open</div>
                        </div>
                        <div className="text-sm leading-[1.5] text-gray-550">Has a need for funds.</div>
                    </div>
                </div>
            </div> */}
        </div>
    );
};

export default ProfilePanel;
