import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Drawer, Input, Button, Checkbox, Message } from '@arco-design/web-react';
import { IconArrowRight } from '@arco-design/web-react/icon';
const TextArea = Input.TextArea;
import { useChatContext } from '@/app/components/Chat/ChatBox/ChatContext';
import { User } from '@/app/components/base/icons/src/public/avatar';
import AnswerIcon from '@/app/components/Widget/Icons/AnswerIcon';
import Edit from '@/assets/icons/edit.svg';
import IconLike from '@/assets/icons/like.svg';
import IconLikeSolid from '@/assets/icons/likeSolid.svg';
import IconDislike from '@/assets/icons/dislike.svg';
import IconDislikeSolid from '@/assets/icons/dislikeSolid.svg';
import { useLanguage } from '@/context/i18n';
import SimilarList from './similarList';
import { updateMark, createMark, simQsList } from '@/services/app';

const ModalMark = ({ flag = '', botId, visible, onClose, item, onAnswerChange }) => {
    const { t } = useTranslation();
    const language = useLanguage();

    const [isQuestionEditing, setIsQuestionEditing] = useState(false);
    const [isAnswerEditing, setIsAnswerEditing] = useState(false);
    const [questionInputValue, setQuestionInputValue] = useState(item.question);
    const [answerInputValue, setAnswerInputValue] = useState(item.answer);
    const { onQuestionChange } = useChatContext();
    const [selectedSimilarQuestions, setSelectedSimilarQuestions] = useState([]);
    // 将 similarQuestions 定义为状态变量
    const [similarQuestions, setSimilarQuestions] = useState(item.similar_questions ? item.similar_questions.split('#') : []);

    const handleQuestionEditClick = () => {
        setIsQuestionEditing(true);
    };

    const handleAnswerEditClick = () => {
        setIsAnswerEditing(true);
    };

    const handleQuestionSaveClick = () => {
        setIsQuestionEditing(false);
        // onQuestionChange(questionInputValue);
    };

    const handleAnswerSaveClick = () => {
        setIsAnswerEditing(false);
        // onAnswerChange(answerInputValue);
    };

    const getSimQsList = async () => {
        let data = {
            question: questionInputValue,
            answer: '',
            language: language,
            num: 10,
        };
        const res = await simQsList(data);
        if (res) {
            // 更新 similarQuestions 状态
            setSimilarQuestions(res.list);
        }
    };

    // 确认
    const handleConfirm = async () => {
        const similarQuestionsStr = selectedSimilarQuestions.join('#');
        let data = {
            group_id: localStorage.getItem('group_id'),
            team_id: localStorage.getItem('team_id'),
            id: item.id,
            question: questionInputValue,
            answer: answerInputValue,
            similar_questions: similarQuestionsStr,
        };
        const res = await updateMark(data);
        if (res) {
            onAnswerChange();
        }
    };

    const handleAdd = async () => {
        const similarQuestionsStr = selectedSimilarQuestions.join('#');
        let data = {
            group_id: localStorage.getItem('group_id'),
            team_id: localStorage.getItem('team_id'),
            bot_id: botId,
            question: questionInputValue,
            answer: answerInputValue,
            similar_questions: similarQuestionsStr,
            conversation_id: item.conversation_id,
        };
        const res = await createMark(data);
        if (res) {
            onClose('add');
            Message.success('新增成功');
        } else {
            Message.error('新增失败');
        }
    };

    const handleDataChange = (selectedItems) => {
        const selectedValues = selectedItems.map((item) => item.value);
        setSelectedSimilarQuestions(selectedValues);
    };

    useEffect(() => {
        if (flag === 'chat') {
            getSimQsList();
        }
    }, []);

    return (
        <Drawer
            title={flag === 'chat' ? '新增标注' : t('appAnnotation.editModal.title')}
            visible={visible}
            maskClosable={false}
            footer={null}
            onOk={onClose}
            onCancel={onClose}
            width={500}
            mask={true}
            className="h-auto top-6 bottom-6 mr-6 rounded-md"
        >
            <div className="flex flex-col h-full">
                <div className="h-full flex-1 overflow-y-auto pb-2">
                    <div className="flex justify-end mb-4">
                        <div>
                            {isQuestionEditing ? (
                                <>
                                    <div>
                                        <TextArea
                                            value={questionInputValue}
                                            onChange={(value) => setQuestionInputValue(value)}
                                            placeholder="请输入"
                                            autoSize
                                            className="min-h-[64px] w-[360px] rounded-md"
                                        />
                                    </div>
                                    <div className="flex justify-end mt-2">
                                        <Button className="h-7 w-16" type="primary" onClick={handleQuestionSaveClick}>
                                            保存
                                        </Button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="max-w-[360px] flex py-2 px-3 rounded-md bg-[#F0F5FF] mb-2">{questionInputValue}</div>
                                    <div className="flex justify-end">
                                        <Edit
                                            className="w-4 h-4 fill-black/25 hover:fill-black/45 transition-colors ease-in-out duration-150 cursor-pointer ml-3"
                                            onClick={handleQuestionEditClick}
                                        />
                                    </div>
                                </>
                            )}
                        </div>
                        <div className="w-7 h-7 rounded-full ml-3">
                            <User className="w-full h-full" />
                        </div>
                    </div>
                    <div className="flex">
                        <div className="w-7 h-7 rounded-full mr-3">
                            <AnswerIcon />
                        </div>
                        <div>
                            {isAnswerEditing ? (
                                <>
                                    <div>
                                        <TextArea
                                            value={answerInputValue}
                                            onChange={(value) => setAnswerInputValue(value)}
                                            placeholder="请输入"
                                            autoSize
                                            className="min-h-[64px] w-[360px] rounded-md"
                                        />
                                    </div>
                                    <div className="flex justify-end mt-2">
                                        <Button className="h-7 w-16" type="primary" onClick={handleAnswerSaveClick}>
                                            保存
                                        </Button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="mb-2 max-w-[360px] flex py-2 px-3 rounded-[10px] border border-[#E5E6EB] bg-[#F7F8FA]">
                                        {answerInputValue}
                                    </div>
                                    <div className="flex justify-end">
                                        {/* <IconLike className="w-4 h-4 fill-black/25 hover:fill-black/45 transition-colors ease-in-out duration-150 cursor-pointer" />
                                        <IconDislike className="w-4 h-4 fill-black/25 hover:fill-black/45 transition-colors ease-in-out duration-150 cursor-pointer ml-3" /> */}
                                        <Edit
                                            className="w-4 h-4 fill-black/25 hover:fill-black/45 transition-colors ease-in-out duration-150 cursor-pointer ml-3"
                                            onClick={handleAnswerEditClick}
                                        />
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                    <div className="pl-6 pr-6 mt-6">
                        <div className=" mb-4">相似问</div>
                        <SimilarList onDataChange={handleDataChange} initialItems={similarQuestions} />
                    </div>
                </div>

                <div className="flex justify-end items-center">
                    <Button className="h-7 w-16" onClick={onClose}>
                        {t('appAnnotation.batchModal.cancel')}
                    </Button>
                    {flag === 'chat' ? (
                        <Button className="h-7 w-16 ml-3" type="primary" onClick={handleAdd}>
                            {t('appLog.table.pagination.submit')}
                        </Button>
                    ) : (
                        <Button className="h-7 w-16 ml-3" type="primary" onClick={handleConfirm}>
                            {t('appLog.table.pagination.submit')}
                        </Button>
                    )}
                </div>
            </div>
        </Drawer>
    );
};

export default ModalMark;
