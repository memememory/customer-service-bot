import { IconClockCircle } from '@arco-design/web-react/icon';
import classNames from '@/utils/classnames';
import Avatar from '@/app/components/Widget/Avatar';
import { IconCloseCircle } from '@arco-design/web-react/icon';
import { formatLocaleTime } from '@/utils/dayjs';
type ChatItemProps = {
    item: any;
    className?: string;
    name: string;
    waitTime?: string;
    unread?: number;
    active?: boolean;
    exit?: boolean; //用户主动退出
    closed?: boolean;
    onClick: () => void;
    onStop: (event: React.MouseEvent<HTMLDivElement>) => void;
};

const ChatItem = ({ item, className, name, waitTime, unread, active, exit, closed, onClick, onStop }: ChatItemProps) => {
    const lastMsg = item.messageList && item.messageList.length > 0 ? item.messageList[item.messageList.length - 1] : {}; // 最新一条消息

    return (
        <div
            className={classNames(
                'p-2 rounded-md cursor-pointer hover:bg-gray-200 transition-all duration-300 ease-in-out border-b',
                className,
                active && 'bg-primary-50',
                exit && 'bg-gray-200'
            )}
            onClick={onClick}
        >
            <div className="flex justify-between">
                <div className="mr-2">
                    <Avatar
                        size={28}
                        className={classNames('text-neutral-950 font-normal border-gray-200 bg-white', active && 'bg-primary-600/50')}
                        name={name}
                    />
                </div>
                <div className="grow min-w-0">
                    <div className="flex items-center justify-between h-6 min-w-0">
                        <div className={classNames('text-sm font-semibold truncate mr-2', closed && 'text-black/50')}>{name}</div>

                        <IconCloseCircle
                            style={{ fontSize: '20px' }}
                            onClick={(event) => {
                                event.stopPropagation(); // 阻止事件传播
                                onStop(item);
                            }}
                        />

                        {/* {!closed && (
                            <div className="text-xs font-normal text-orange-400 flex items-center bg-orange-100 rounded-full px-[6px] py-[2px] shrink-0">
                                <IconClockCircle className="w-3 h-3 mr-1" />
                                <span>{waitTime}</span>
                            </div>
                        )}
                        {closed && (
                            <div className="text-xs font-normal text-red-500 flex items-center bg-red-100 rounded-full px-[6px] py-[2px] shrink-0">
                                <IconClockCircle className="w-3 h-3 mr-1" />
                                <span>Closed</span>
                            </div>
                        )} */}
                    </div>
                    <div className="flex items-center w-full h-6 min-w-0">
                        <div
                            className={classNames(
                                'grow text-sm font-normal text-neutral-950 truncate',
                                active && 'text-gray-550',
                                closed && 'text-black/50'
                            )}
                        >
                            {lastMsg.content}
                        </div>
                        <div className={classNames('ml-2 shrink-0 text-xs font-normal text-gray-550 leading-5', closed && 'text-black/50')}>
                            {lastMsg.created_time ? formatLocaleTime(lastMsg.created_time) : ''}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChatItem;
