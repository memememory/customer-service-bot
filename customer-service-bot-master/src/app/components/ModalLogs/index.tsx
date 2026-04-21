import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Drawer, Input, Button, Checkbox, Message } from '@arco-design/web-react';
import { User } from '@/app/components/base/icons/src/public/avatar';
import AnswerIcon from '@/app/components/Widget/Icons/AnswerIcon';
import Edit from '@/assets/icons/edit.svg';
import IconLike from '@/assets/icons/like.svg';
import IconLikeSolid from '@/assets/icons/likeSolid.svg';
import IconDislike from '@/assets/icons/dislike.svg';
import IconDislikeSolid from '@/assets/icons/dislikeSolid.svg';
import { logsDetails, logsFeedback } from '@/services/app';
import { agentFeedbacks, humanFeedbacks } from '@/services/user';
import ModalMark from '@/app/components/ModalMark';
import classNames from '@/utils/classnames';

const ModalLogs = ({ botId, visible, onClose, onAddMark, item, isEdit }) => {
    const { t } = useTranslation();
    const [data, setData] = useState([]);
    const [editShow, setEditShow] = useState(false);
    const [editData, setEditData] = useState({});
    const [offset, setOffset] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [total, setTotal] = useState(0);
    const scrollRef = useRef(null);

    const getDetails = (newOffset = 0) => {
        setIsLoading(true);
        logsDetails({
            conversation_id: item.conversation_id,
            offset: newOffset,
            limit: 40,
        }).then((res) => {
            if (newOffset === 0) {
                setData(res.list);
            } else {
                setData((prevData) => [...prevData, ...res.list]);
            }
            setOffset(newOffset + 40);
            setTotal(res.total);
            setIsLoading(false);
        });
    };
    const handleEdit = (item, index) => {
        let obj = {
            question: data[index - 1].content,
            answer: item.content,
            conversation_id: item.conversation_id,
        };
        setEditData(obj);
        setEditShow(true);
    };

    function onAnswerChange(flag) {
        if (flag === 'add') {
            onAddMark();
        }
        setEditShow(false);
    }

    useEffect(() => {
        getDetails();
    }, []);

    useEffect(() => {
        const handleScroll = () => {
            const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
            if (scrollTop + clientHeight >= scrollHeight - 10 && !isLoading && data.length < total) {
                getDetails(offset);
            }
        };
        const scrollContainer = scrollRef.current;
        if (scrollContainer) {
            scrollContainer.addEventListener('scroll', handleScroll);
        }
        return () => {
            if (scrollContainer) {
                scrollContainer.removeEventListener('scroll', handleScroll);
            }
        };
    }, [offset, isLoading]);
    const like = async (item, rating) => {
        if (item.role == 'assistant') {
            // 机器人回复
            let data = {
                id: item.id,
                operator_rating: rating,
            };

            const res = await logsFeedback(data);
            if (res) {
                setData((prevData) =>
                    prevData.map((dataItem) =>
                        dataItem.id === item.id ? { ...dataItem, feedback: { ...dataItem.feedback, operator_rating: rating } } : dataItem
                    )
                );
            }
        } else {
            //人工回复
            let data = {
                id: item.id,
                operator_rating: rating,
            };

            const res = await logsFeedback(data);
            if (res) {
                setData((prevData) =>
                    prevData.map((dataItem) =>
                        dataItem.id === item.id ? { ...dataItem, feedback: { ...dataItem.feedback, operator_rating: rating } } : dataItem
                    )
                );
            }
        }
    };

    return (
        <Drawer
            title={'日志详情'}
            visible={visible}
            maskClosable={false}
            footer={null}
            onCancel={onClose}
            width={600}
            mask={true}
            className="h-auto top-6 bottom-6 mr-6 rounded-md"
        >
            <div className="flex flex-col h-full  p-2">
                <div ref={scrollRef} className="h-full flex-1 overflow-y-auto pb-2">
                    {data.map((item, index) => (
                        <div key={index}>
                            {item.role === 'user' && (
                                <div className="flex justify-end mb-4">
                                    <div className="max-w-[360px] flex py-2 px-3 rounded-md bg-[#F0F5FF] mb-2">{item.content}</div>
                                    <div className="w-7 h-7 rounded-full ml-3">
                                        <User className="w-full h-full" />
                                    </div>
                                </div>
                            )}
                            {item.role !== 'user' && (
                                <div className="flex">
                                    <div className="w-7 h-7 rounded-full mr-3">
                                        <AnswerIcon />
                                    </div>
                                    <div>
                                        <div className="mb-1 min-w-[100px] max-w-[360px] flex py-2 px-3 rounded-[10px] border border-[#E5E6EB] bg-[#F7F8FA]">
                                            {item.content}
                                        </div>
                                        <div className="flex justify-end mb-2">
                                            {item.feedback.operator_rating === 'like' ? (
                                                <IconLikeSolid
                                                    className={classNames('w-4 h-4', item.feedback.operator_rating === 'like' && 'fill-black/25')}
                                                />
                                            ) : (
                                                <IconLike
                                                    onClick={() => like(item, 'like')}
                                                    className="w-4 h-4 fill-black/25 hover:fill-black/45 transition-colors ease-in-out duration-150 cursor-pointer"
                                                />
                                            )}
                                            {item.feedback.operator_rating === 'dislike' ? (
                                                <IconDislikeSolid
                                                    className={classNames(
                                                        'w-4 h-4  ml-3',
                                                        item.feedback.operator_rating === 'dislike' && 'fill-black/25 '
                                                    )}
                                                />
                                            ) : (
                                                <IconDislike
                                                    onClick={() => like(item, 'dislike')}
                                                    className="w-4 h-4 fill-black/25 hover:fill-black/45 transition-colors ease-in-out duration-150 cursor-pointer ml-3"
                                                />
                                            )}
                                            {/* 语音agent日历列表不能标注 */}
                                            {item.role == 'assistant' && isEdit && (
                                                <Edit
                                                    onClick={() => handleEdit(item, index)}
                                                    className="w-4 h-4 fill-black/25 hover:fill-black/45 transition-colors ease-in-out duration-150 cursor-pointer ml-3"
                                                />
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                    {isLoading && <div>Loading...</div>}
                </div>
            </div>
            {editShow && (
                <ModalMark flag="chat" botId={botId} visible={editShow} onClose={onAnswerChange} item={editData} onAnswerChange={onAnswerChange} />
            )}
        </Drawer>
    );
};

export default ModalLogs;
