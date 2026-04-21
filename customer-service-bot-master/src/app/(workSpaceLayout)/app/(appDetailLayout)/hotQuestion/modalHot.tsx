import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Drawer, Input, Button } from '@arco-design/web-react';
import { IconArrowRight } from '@arco-design/web-react/icon';
const TextArea = Input.TextArea;
const ModalHot = ({ visible, onClose, question, item }) => {
    const { t } = useTranslation();
    const [isQuestionEditing, setIsQuestionEditing] = useState(false);
    const [isAnswerEditing, setIsAnswerEditing] = useState(false);
    const [questionInputValue, setQuestionInputValue] = useState(question);
    const [answerInputValue, setAnswerInputValue] = useState(item.content);
    const handleQuestionEditClick = () => {
        setIsQuestionEditing(true);
    };

    const handleAnswerEditClick = () => {
        setIsAnswerEditing(true);
    };

    const handleQuestionSaveClick = () => {
        setIsQuestionEditing(false);
    };

    const handleAnswerSaveClick = () => {
        setIsAnswerEditing(false);
    };
    const sure = () => {
        onClose();
    };

    return (
        <Drawer
            title="热点问题"
            visible={visible}
            footer={null}
            maskClosable={false}
            onOk={onClose}
            onCancel={onClose}
            width={500}
            className="h-[80%] mt-[12%] shadow-lg mr-2 rounded-md"
        >
            <div className="flex flex-col h-full relative">
                <div className="flex-grow overflow-y-auto">
                    <div className="flex mb-4">
                        <div>
                            <IconArrowRight className="ml-1" />
                        </div>
                        <div className="pl-3 ">
                            <div className="mb-1 text-sm">{t('appAnnotation.editModal.queryName')}</div>
                            {isQuestionEditing ? (
                                <>
                                    <div>
                                        <TextArea
                                            value={questionInputValue}
                                            onChange={(value) => setQuestionInputValue(value)}
                                            placeholder="Enter something"
                                            autoSize
                                            style={{ minHeight: 64, width: 350, marginBottom: 16 }}
                                        />
                                    </div>

                                    <Button onClick={handleQuestionSaveClick}>{t('appAnnotation.editModal.save')}</Button>
                                </>
                            ) : (
                                <>
                                    <div className="mb-2 text-sm">{questionInputValue}</div>
                                    <Button onClick={handleQuestionEditClick}>{t('appAnnotation.editModal.edit')}</Button>
                                </>
                            )}
                        </div>
                    </div>
                    <div className="flex">
                        <div>
                            <IconArrowRight className="ml-1" />
                        </div>
                        <div className="pl-3 ">
                            <div className="mb-1 text-sm">答案</div>
                            {isAnswerEditing ? (
                                <>
                                    <div>
                                        <TextArea
                                            value={answerInputValue}
                                            onChange={(value) => setAnswerInputValue(value)}
                                            placeholder="Enter something"
                                            autoSize
                                            style={{ minHeight: 64, width: 350, marginBottom: 16 }}
                                        />
                                    </div>

                                    <Button onClick={handleAnswerSaveClick}>保存</Button>
                                </>
                            ) : (
                                <>
                                    <div className="mb-2 text-sm">{answerInputValue}</div>
                                    <Button onClick={handleAnswerEditClick}>编辑</Button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 bg-white pt-4 border-t border-gray-200 flex justify-end space-x-4">
                    <Button onClick={onClose} className="bg-gray-200 hover:bg-gray-300">
                        取消
                    </Button>
                    <Button onClick={sure} type="primary">
                        确认
                    </Button>
                </div>
            </div>
        </Drawer>
    );
};

export default ModalHot;
