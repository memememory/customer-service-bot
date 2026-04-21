import React, { memo, FC, MutableRefObject, useRef, useState, useContext } from 'react';
import { Modal, Form, Input, Button, Message } from '@arco-design/web-react';
import { IconPlus } from '@arco-design/web-react/icon';
import { createSynonyms } from '@/services/app';
import { ChatDataContext } from '@/app/(commonLayout)/appold/(appDetailLayout)/chatDataContext';

const TextArea = Input.TextArea;
type ToolExtensionProp = {
    toolRef: MutableRefObject<HTMLDivElement>;
    showTool: boolean;
    toolPosition: { x: number; y: number };
    selectedTxt: string;
    isModalVisible: boolean;
    setIsModalVisible: (value: boolean) => void;
    setShowTool: (value: boolean) => void;
    setSelectedTxt: (value: string) => void;
    // 方法
    handleMouseUp: () => void;
    handleAddSelectedTxt: () => void;
};

const ToolExtension: FC<ToolExtensionProp> = ({
    toolRef,
    showTool,
    toolPosition,
    selectedTxt,
    isModalVisible,
    setIsModalVisible,
    setShowTool,
    setSelectedTxt,
    // 方法
    handleMouseUp,
    handleAddSelectedTxt,
}) => {
    const { botId } = useContext(ChatDataContext);

    const [synonym, setSynonym] = useState('');
    const [synonymLoading, setSynonymLoading] = useState(false);

    // 表单弹窗确认提交
    const handleOk = () => {
        // 这里可以添加提交请求逻辑
        if (!selectedTxt) {
            Message.error('请先选择文本');
        }

        if (!synonym) {
            Message.error('请先填写同义词');
        }
        setSynonymLoading(true);
        try {
            setSynonymLoading(true);
            let data = {
                group_id: localStorage.getItem('group_id'),
                team_id: localStorage.getItem('team_id'),
                bot_id: botId,
                word: selectedTxt,
                synonym: synonym,
            };
            let res = createSynonyms(data);
            if (res) {
                Message.success('新增成功');
                setIsModalVisible(false);
                setShowTool(false);
                setSelectedTxt('');
                setSynonym('');
            } else {
                Message.error('新增失败');
            }
        } catch (error) {
        } finally {
            setSynonymLoading(false);
        }
    };

    // 表单弹窗取消
    const handleCancel = () => {
        setIsModalVisible(false);
        setShowTool(false);
        setSelectedTxt('');
    };

    const handleSynonym = () => {
        // 清空文本
        setSynonym('');
        handleAddSelectedTxt();
    };

    // 同义词输入框变化
    const handleSynonymChange = (e) => {
        setSynonym(e);
    };

    return (
        <>
            {/* 工具按钮区域 */}
            {showTool && (
                <div
                    ref={toolRef} // 绑定引用，用于判断点击是否在工具按钮区域内
                    style={{
                        position: 'fixed',
                        top: toolPosition.y,
                        left: toolPosition.x,
                        width: '110px', // 工具按钮区域的宽度
                        height: '30px', // 工具按钮区域的高度
                        backgroundColor: '#fff',
                        boxShadow: '0px 3px 6px -4px rgba(0, 0, 0, 0.12), 0px 6px 16px 0px rgba(0, 0, 0, 0.08), 0px 9px 28px 8px rgba(0, 0, 0, 0.05)',
                        cursor: 'pointer',
                    }}
                    onClick={handleSynonym}
                >
                    <Button icon={<IconPlus />} style={{ backgroundColor: '#fff' }}>
                        添加同义词
                    </Button>
                </div>
            )}
            {/* 表单弹窗 */}
            <Modal
                className="common-arco-modal w-[288px]"
                title={
                    <div className="py-3">
                        <h3 className="text-base not-italic leading-6 ">添加同义词</h3>
                    </div>
                }
                visible={isModalVisible}
                onOk={handleOk}
                onCancel={handleCancel}
                footer={null}
                closeIcon={null}
            >
                <Form layout="vertical">
                    <TextArea placeholder="请输入" className="w-64 min-h-[68px] mb-[16px]" value={synonym} onChange={handleSynonymChange} />
                </Form>
                <div className="flex items-center justify-end gap-x-2">
                    <Button key="cancel" onClick={handleCancel}>
                        取消
                    </Button>
                    <Button key="submit" type="primary" onClick={handleOk} loading={synonymLoading}>
                        确定
                    </Button>
                </div>
            </Modal>
        </>
    );
};

export default memo(ToolExtension);
