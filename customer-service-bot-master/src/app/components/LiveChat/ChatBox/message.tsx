import classNames from '@/utils/classnames';
import Avatar from '@/app/components/Widget/Avatar';
import CopyBtn from '@/app/components/Widget/CopyBtn';
import IconSad from '@/app/components/LiveChat/Icons/expression/sad.svg';
import IconQuiet from '@/app/components/LiveChat/Icons/expression/quiet.svg';
import { formatLocaleTime } from '@/utils/dayjs';
import BasicContent from '@/app/components/Chat/ChatBox/Answer/BasicContent';
import { Message as MessageType } from '../types';
import AnswerIcon from '@/app/components/Widget/Icons/AnswerIcon';
import { IconUser } from '@arco-design/web-react/icon';

type MessageProps = {
    message: any;
    role?: string;
};

const Message = ({ message, role }: MessageProps) => {
    return (
        <div className={classNames('flex gap-x-[10px]', role === 'agent' || role === 'assistant' ? 'flex-row-reverse' : 'flex-row')}>
            {role === 'assistant' && (
                <div className="shrink-0 relative w-10 h-10 ">
                    <AnswerIcon />
                </div>
            )}
            {role === 'user' && (
                <div className="shrink-0 flex w-8 h-8 justify-center items-center rounded-full text-primary-600 border border-primary-600 bg-sky-150">
                    <IconUser style={{ fontSize: '16px' }} />{' '}
                </div>
            )}
            {role === 'agent' && <Avatar name={message.user_name} size={32} />}
            <div className="group flex flex-col gap-y-2">
                <div
                    className={classNames(
                        'px-3 py-2 max-w-3xl text-sm text-neutral-950 bg-sky-50 rounded-lg',
                        role === 'agent' || role === 'assistant' ? 'bg-sky-50' : 'bg-gray-75'
                    )}
                >
                    <BasicContent item={message} reasoning={false} />
                </div>
                <div className="h-4">
                    <div className="flex w-full justify-between">
                        <span className="text-xs text-gray-550/50">{formatLocaleTime(message.created_time)}</span>
                        <div className="flex justify-between ml-2">
                            <CopyBtn value={message.content} />
                        </div>
                    </div>
                </div>
            </div>
            {/* <div className="flex items-center justify-center h-9 shrink-0 cursor-pointer transition-all duration-300 ease-in-out">
                <IconQuiet />
            </div> */}
        </div>
    );
};

export default Message;
