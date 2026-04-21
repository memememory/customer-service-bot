'use client';
import type { FC } from 'react';
import { useMount } from 'ahooks';
import React, { useState, useEffect } from 'react';
import { Switch, Tooltip } from '@arco-design/web-react';
import { RiDeleteBinLine, RiEditLine } from '@remixicon/react';
import { type McpInfo } from '@/types/datasets';
import IconText from '../toolIcon.svg';
import { IconDown, IconUp } from '@arco-design/web-react/icon';
import { mcpToolList } from '@/services/datasets';
import { IconQuestionCircle } from '@arco-design/web-react/icon';

type ToolItemProps = {
    dex: number;
    config: McpInfo;
    onRemove: (dex: number) => void;
    onEdit: (newTool: McpInfo, dex: number) => void;
    onToolEnableChange: (dex: number, data) => void; // 新增回调
};

const ToolItem: FC<ToolItemProps> = ({ dex, config, onEdit, onRemove, onToolEnableChange }) => {
    const [isHidden, setIsHidden] = useState(false);
    const [toolList, setToolList] = useState([]);

    const handleToggleHide = () => {
        setIsHidden((prev) => !prev);
    };

    const handleToolEnableChange = (item, enable: boolean) => {
        setToolList((prevTools) => {
            const updatedTools = prevTools.map((tool) =>
                tool.name === item.name ? { ...tool, enable: enable, sse_url: config.sse_url, parameters: item.inputSchema } : tool
            );
            const enableTools = updatedTools;
            onToolEnableChange(dex, enableTools);
            return updatedTools;
        });
    };

    useMount(async () => {
        try {
            const res: any = await mcpToolList({
                name: config.name,
                description: config.description,
                sse_url: config.sse_url,
                header: config.header,
            });
            if (res && res.tools) {
                const configTools = config.mcp_tools || [];
                // 根据返回的数据回填enable
                const mergedTools = res.tools.map((tool) => {
                    tool.sse_url = config.sse_url;
                    tool.parameters = tool.inputSchema;
                    const configTool = configTools.find((t) => t.name === tool.name);
                    const enable = configTool?.enable !== undefined ? configTool.enable : true;

                    return {
                        ...tool,
                        enable,
                    };
                });

                setToolList(mergedTools);
                onToolEnableChange(dex, mergedTools);
            } else {
                setToolList([]);
            }
        } catch (error) {
            setToolList([]);
        }
    });

    return (
        <div className=" relative mb-2 last-of-type:mb-0  w-full bg-white rounded-lg px-3 py-[6px]">
            {/* mcp信息 */}
            <div className="group relative flex items-center py-1 w-full  rounded-lg">
                <div className="grow flex items-center">
                    <div className="shrink-0 mr-2">
                        <IconText className="w-4 h-4" />
                    </div>
                    <div className="flex items-center ">
                        <div className="grow text-sm leading-6 font-medium text-text-primary truncate" title={config.name}>
                            {config.name}
                        </div>
                    </div>
                </div>
                <div>
                    <div className=" flex items-center ">
                        <div
                            className="flex items-center justify-center w-6 h-6 hover:bg-gray-75 rounded-md cursor-pointer"
                            onClick={() => onEdit(config, dex)}
                        >
                            <RiEditLine className="w-4 h-4 text-gray-500 " />
                        </div>
                        <div
                            className="flex items-center justify-center w-6 h-6 hover:bg-gray-75 rounded-md cursor-pointer"
                            onClick={() => onRemove(dex)}
                        >
                            <RiDeleteBinLine className="w-4 h-4 text-gray-500 group-hover/action:bg-gray-75" />
                        </div>
                    </div>
                    {/* <div className="flex items-center cursor-pointer" onClick={handleToggleHide}>
                        <div>{isHidden ? <IconDown /> : <IconUp />}</div>
                    </div> */}
                </div>
            </div>
            {/* 工具列表信息 */}
            <div
                className="transition-all duration-100 pl-4 w-full rounded-lg"
                style={{
                    display: isHidden ? 'none' : 'block',
                    visibility: isHidden ? 'hidden' : 'visible',
                    transform: isHidden ? 'translateY(-10px)' : 'translateY(0)',
                }}
            >
                {toolList.length > 0 ? (
                    <div>
                        {toolList.map((item, index) => (
                            <div className="flex items-center justify-between w-full py-1 pr-1 my-1" key={item.name}>
                                <div className="flex items-center flex-1">
                                    <div className="shrink-0 mr-2">
                                        <IconText className="w-4 h-4" />
                                    </div>
                                    <div className="text-sm leading-[22px] font-medium text-text-primary" title={item.name}>
                                        {item.name}
                                    </div>
                                    <Tooltip position="bottom" trigger="hover" content={item.description}>
                                        <IconQuestionCircle className="w-4 h-4 ml-2 text-[#93A3BC]" />
                                    </Tooltip>
                                </div>
                                <div className="ml-2">
                                    <Switch size="small" checked={item.enable} onChange={(checked) => handleToolEnableChange(item, checked)} />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-sm text-gray-500 py-2">没有可用工具</div>
                )}
            </div>
        </div>
    );
};

export default ToolItem;
