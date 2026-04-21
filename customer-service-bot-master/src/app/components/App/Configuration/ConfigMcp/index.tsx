'use client';

import type { FC } from 'react';
import React from 'react';
import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Upload, Form, Input, Checkbox, Button, Message } from '@arco-design/web-react';
import { IconPlus } from '@arco-design/web-react/icon';
const FormItem = Form.Item;
const TextArea = Input.TextArea;
import { useDebugConfigContext } from '@/context/DebugConfigContext';
import { useFormattingChangedDispatcher } from '../DebugView/hooks';
import FeaturePanel from '../Features/FeaturePanel';
import ToolItem from './ToolItem';
import McpIcon from './mcpIcon.svg';
import ModalBox from '@/app/components/Widget/Modal';
import { type McpInfo } from '@/types/datasets';
import OperationBtn from '../common/OperationBtn';
interface Props {
    source?: string;
    mcpServers?: any;
    setToolsConfig?: (config: any) => void;
}
const ConfigMcp: FC<Props> = ({ source, mcpServers, setToolsConfig }) => {
    const { t } = useTranslation();
    let { toolsList, setToolsList } = useDebugConfigContext();
    // 语音agent页面，数据
    if (source === 'audio') {
        toolsList = mcpServers ? mcpServers : [];
    }
    const [form] = Form.useForm();
    const [mcp, setMcp] = useState(false);
    const [edit, setEdit] = useState(false);
    const [editIndex, setEditIndex] = useState<number | null>(null);
    const formattingChangedDispatcher = useFormattingChangedDispatcher();

    const isNameExists = (name: string, excludeIndex?: number): boolean => {
        return toolsList.some((item, index) => {
            // 编辑时排除当前项，添加时不排除
            return item.name === name && index !== excludeIndex;
        });
    };
    const isSseUrlExists = (sse_url: string, excludeIndex?: number): boolean => {
        return toolsList.some((item, index) => {
            // 编辑时排除当前项，添加时不排除
            return item.sse_url === sse_url && index !== excludeIndex;
        });
    };
    const onRemove = (dex: number) => {
        const newTools = [...toolsList.slice(0, dex), ...toolsList.slice(dex + 1)];
        console.log(newTools);
        if (source === 'audio') {
            setToolsConfig(newTools);
        } else {
            setToolsList(newTools);
        }
        formattingChangedDispatcher();
    };

    const handleAdd = () => {
        setMcp(true);
        setEdit(false);
        setEditIndex(null);
    };
    const handleEdit = (editTool: McpInfo, dex: number) => {
        setMcp(true);
        setEdit(true);
        setEditIndex(dex);
        form.setFieldsValue(editTool);
        formattingChangedDispatcher();
    };
    const onToolEnableChange = (dex: number, data) => {
        const newTools = [...toolsList];
        if (newTools[dex]) {
            newTools[dex] = {
                ...newTools[dex],
                mcp_tools: data,
            };

            // 更新状态
            if (source === 'audio') {
                setToolsConfig(newTools);
            } else {
                setToolsList(newTools);
            }

            formattingChangedDispatcher();
        }
    };

    const sure = (changeValue) => {
        const nameExists = isNameExists(changeValue.name, editIndex);
        const sseUrlExists = isSseUrlExists(changeValue.sse_url, editIndex);
        if (nameExists) {
            Message.error('名字不能重复');
            return;
        }
        if (sseUrlExists) {
            Message.error('SSE URL不能重复');
            return;
        }
        if (!edit) {
            const newTools = [...toolsList, changeValue];
            if (source === 'audio') {
                setToolsConfig(newTools);
            } else {
                setToolsList(newTools);
            }
        } else {
            const index = editIndex;
            const newTools = [...toolsList.slice(0, index), changeValue, ...toolsList.slice(index + 1)];
            if (source === 'audio') {
                setToolsConfig(newTools);
            } else {
                setToolsList(newTools);
            }
        }
        onClose();
        formattingChangedDispatcher();
    };
    const onClose = () => {
        setMcp(false);
        form.resetFields();
    };
    return (
        <>
            <FeaturePanel
                className="mt-4"
                headerIcon={<McpIcon className="w-4 h-4 fill-gray-550" />}
                title={t('appDebug.feature.tools.title')}
                childrenHide={true}
                headerRight={
                    <div className="flex items-center gap-1">
                        <OperationBtn type="add" onClick={handleAdd} />
                    </div>
                }
                collapse={true}
            >
                {!toolsList.length && (
                    <div className="mt-1 pb-2">
                        <div className="pt-2 pb-1 text-xs text-gray-500">{t('appDebug.feature.tools.description')}</div>
                    </div>
                )}
                {toolsList.length > 0 && (
                    <div className="flex flex-wrap pb-2 justify-between">
                        {toolsList.map((item, index) => (
                            <ToolItem
                                key={item.name}
                                dex={index}
                                config={item}
                                onRemove={onRemove}
                                onEdit={handleEdit}
                                onToolEnableChange={onToolEnableChange}
                            />
                        ))}
                    </div>
                )}
                {/* <Button className="h-8 rounded-lg !bg-white text-text-secondary" icon={<IconPlus />} onClick={handleAdd}>
                    添加
                </Button> */}
            </FeaturePanel>
            <ModalBox alignCenter={false} visible={mcp} onCancel={onClose} className="w-[600px]" closable overflowVisible footer={null}>
                <div className="mb-4 text-text-primary text-base font-bold">添加MCP服务</div>
                <Form style={{ width: '100%' }} autoComplete="off" layout="vertical" form={form} onSubmit={sure}>
                    <FormItem
                        label="名字"
                        requiredSymbol={{ position: 'end' }}
                        field="name"
                        rules={[{ required: true, message: t('app.newApp.nameNotEmpty') }]}
                    >
                        <Input placeholder="输入自定义函数的名称" className="rounded-md" />
                    </FormItem>
                    <FormItem
                        label="描述"
                        requiredSymbol={{ position: 'end' }}
                        field="description"
                        rules={[{ required: true, message: '描述不能为空' }]}
                    >
                        <TextArea placeholder="输入自定义函数的描述" className="min-h-24 w-full rounded-md" />
                    </FormItem>
                    <FormItem
                        label="SSE URL"
                        requiredSymbol={{ position: 'end' }}
                        field="sse_url"
                        rules={[{ required: true, message: 'SSE URL不能为空' }]}
                    >
                        <Input placeholder="http://localhost:5000/sse" className="rounded-md" />
                    </FormItem>
                    <FormItem label="请求Header" field="header">
                        <TextArea placeholder="选填JSON，如{'Authorization';'Bearer xxx'}" className="min-h-24 w-full rounded-md" />
                    </FormItem>
                    <FormItem className="flex justify-end items-center mb-0">
                        <Button className="h-8 w-16 rounded-lg" onClick={onClose}>
                            {t('appAnnotation.batchModal.cancel')}
                        </Button>
                        <Button className="h-8 w-16 ml-3 rounded-lg" type="primary" htmlType="submit">
                            {t('appAnnotation.batchModal.ok')}
                        </Button>
                    </FormItem>
                </Form>
            </ModalBox>
        </>
    );
};

export default React.memo(ConfigMcp);
