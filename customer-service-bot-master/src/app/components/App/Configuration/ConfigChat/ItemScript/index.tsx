'use client';
import type { FC, ReactNode } from 'react';
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Switch, Input, Message, Button, Spin } from '@arco-design/web-react';
const TextArea = Input.TextArea;
import classNames from '@/utils/classnames';
import { IconPlus, IconMinusCircle } from '@arco-design/web-react/icon';
import { PortalFollower, PortalFollowerContent, PortalFollowerTrigger } from '@/app/components/Widget/PortalFollower';
import { debounce } from 'lodash-es';
import { useDeepCompareEffect } from 'ahooks';
import AiCreate from '@/assets/icons/aiCreate.svg';
import { useChatDataContext } from '@/app/(workSpaceLayout)/app/(appDetailLayout)/chatDataContext';
import { optimizeOpen } from '@/services/app';

export type IFeaturePanelProps = {
    className?: string;
    activeKey: string;
    value?: any;
    onChange?: (value: any) => void;
    children?: ReactNode;
};

const Item: FC<IFeaturePanelProps> = ({ className, activeKey, value = {}, onChange, children }) => {
    const { botId } = useChatDataContext();
    // 根据 activekey 决定使用 say_words 还是 texts
    const getWordsData = () => {
        return activeKey === 'open' ? value.say_words : value.texts;
    };
    // 初始化 inputItems 状态
    const [inputItems, setInputItems] = useState(() => {
        const words = getWordsData();
        if (words.length > 0) {
            return words.map((value, index) => ({
                id: `word-${index}`,
                value: value,
            }));
        }
        return [{ id: 'word-0', value: '' }];
    });

    // 监听 value 和 activekey 变化，更新 inputItems
    useDeepCompareEffect(() => {
        const words = getWordsData();
        if (words.length > 0) {
            setInputItems(
                words.map((content, index) => ({
                    id: `word-${index}`,
                    value: content,
                }))
            );
        } else {
            setInputItems([{ id: 'word-0', content: '' }]);
        }
    }, [value.say_words, value.texts, activeKey]);

    const focusedIdRef = useRef<string | null>(inputItems[0].id);
    const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});
    const variables = ['联系人', '公司', '姓名', '微信'];

    const registerRef = useCallback((id: string, ref: HTMLInputElement | null) => {
        if (ref) inputRefs.current[id] = ref;
    }, []);

    // 获取焦点，获得当前的ref
    const handleFocus = (id: string) => {
        focusedIdRef.current = id;
    };

    // 插入变量到当前光标所在的输入框
    const insertVariable = useCallback(
        (variable: string) => {
            const targetId = focusedIdRef.current;
            if (!targetId) return;
            const input = inputRefs.current[targetId];
            if (!input) return;
            const cursorStart = inputRefs.current[targetId]?.selectionStart || 0;

            const newItems = inputItems.map((item) => {
                if (item.id !== targetId) return item;

                const currentValue = item.value;
                const newValue = currentValue.substring(0, cursorStart) + `【${variable}】` + currentValue.substring(cursorStart);

                return { ...item, value: newValue };
            });

            setInputItems(newItems);
            debouncedOnChange({
                ...value,
                words: newItems.map((item) => item.value),
            });
            // 延迟执行光标定位（在重渲染后）
            setTimeout(() => {
                const input = inputRefs.current[targetId];
                if (input) {
                    const newCursorPos = cursorStart + variable.length + 2;
                    input.selectionStart = newCursorPos;
                    input.selectionEnd = newCursorPos;
                }
            }, 0);
        },
        [inputItems]
    );

    // 添加输入框
    const addInputItem = () => {
        const newId = `word-${inputItems.length + 1}`;
        focusedIdRef.current = '';
        setInputItems((prev) => [...prev, { id: newId, value: '' }]);
    };

    // 删除输入框
    const removeInputItem = (id: string, index: number) => {
        if (inputItems.length <= 1) return;
        // 删除前检查是否是当前聚焦项
        if (focusedIdRef.current === id) {
            focusedIdRef.current = '';
        }
        const newItems = inputItems.filter((item) => item.id !== id);
        debouncedOnChange({
            ...value,
            words: newItems.map((item) => item.value),
        });
    };
    const debouncedOnChange = useCallback(
        debounce((newValue: any) => {
            onChange(newValue);
        }, 300),
        [onChange]
    );
    // 更新输入框内容
    const handleInputChange = (index: number, val: any) => {
        const newItems = [...inputItems];
        newItems[index].value = val;
        setInputItems(newItems);
        debouncedOnChange({
            ...value,
            words: newItems.map((item) => item.value),
        });
    };
    // 失去焦点传递数据
    const handleBlur = () => {
        debouncedOnChange({
            ...value,
            words: inputItems.map((item) => item.value),
        });
    };
    // 更新挂断策略
    const handleHangupChange = (field: string, e: React.ChangeEvent<HTMLInputElement>) => {
        const value = parseInt(e.target.value, 10);

        // 验证输入
        if (isNaN(value) || value < 1) {
            Message.warning('请输入大于0的整数');
            return;
        }

        // 限制最大值，防止不合理输入
        const maxValues = {
            no_response_times: 10,
            duration_minutes: 60,
        };

        if (value > maxValues[field]) {
            Message.warning(`该值不能超过${maxValues[field]}`);
            return;
        }

        if (onChange) {
        }
    };
    const [aiVisible, setAiVisible] = useState(false);
    const [aiData, setAiData] = useState('');
    const promptAiChange = () => {
        setAiVisible(true);
        let optimize_type = activeKey === 'open' ? 'open_words' : 'end_words';
        optimizeOpen({
            text: inputItems[0].value,
            bot_id: botId,
            optimize_type: optimize_type,
        }).then((res: any) => {
            setAiData(res.text);
        });
    };
    const promptAiClick = () => {
        handleInputChange(0, aiData);
        setAiVisible(false);
        setAiData('');
    };
    return (
        <div className={classNames(className)}>
            {/* <div className="mt-2 flex items-center">
                <div className="text-sm leading-[22px] text-text-primary">开关</div>
                <div className="flex items-center ml-2">
                    <Switch size="small" checked={value?.enabled} onChange={(checked) => onChange?.({ ...value, enabled: checked })} />
                </div>
            </div> */}

            {/* <div className="mt-2 flex items-center">
                <div className="text-sm leading-[22px] text-text-secondary">变量</div>
                <div className="flex items-center">
                    {variables.map((item) => (
                        <div
                            key={item}
                            className="flex text-sm leading-[22px] text-text-primary py-1 px-2 ml-2 rounded-lg bg-white hover:bg-gray-75 cursor-pointer"
                            onClick={() => insertVariable(item)}
                        >
                            {item}
                        </div>
                    ))}
                </div>
            </div> */}

            {/* <div className="mt-2 space-y-2">
                {inputItems.map((item, index) => (
                    <div key={item.id} className="relative flex items-center">
                        <input
                            ref={(ref) => registerRef(item.id, ref)}
                            className="bg-white rounded-lg border-none px-3 py-2 w-full focus:outline-none"
                            value={item.value}
                            onChange={(e) => handleInputChange(index, e.target.value)}
                            onFocus={() => handleFocus(item.id)}
                            onBlur={() => handleBlur()}
                            placeholder={`请输入`}
                        />

                        {inputItems.length > 1 && (
                            <IconMinusCircle className="ml-2 w-4 h-4 cursor-pointer text-gray-400" onClick={() => removeInputItem(item.id, index)} />
                        )}
                    </div>
                ))}
                <Button style={{ background: '#fff' }} className="h-8 rounded-lg hover:bg-gray-50 text-gray-800" onClick={addInputItem}>
                    <IconPlus className="w-4 h-4 mr-1" />
                    添加话术
                </Button>
            </div> */}
            <div className="mt-2 space-y-2 relative">
                <div className="absolute w-8 h-8 right-0 top-[-40px] z-10">
                    <PortalFollower
                        open={aiVisible}
                        onOpenChange={setAiVisible}
                        placement="bottom-end"
                        offset={{
                            mainAxis: 4,
                        }}
                    >
                        <PortalFollowerTrigger onClick={promptAiChange}>
                            <div className="p-2 hover:bg-[#FFF] rounded-lg">
                                <AiCreate className="cursor-pointer w-4 h-4" />
                            </div>
                        </PortalFollowerTrigger>
                        <PortalFollowerContent className="z-[20]">
                            <div className="bg-white border border-[#E5E6EB] w-[440px] p-4 rounded-xl">
                                <div className="h-[100px]">{aiData ? <div>{aiData}</div> : <Spin />}</div>
                                <div className="flex mt-4">
                                    <div className="promptAi w-16 h-8 leading-8 mr-2">
                                        <span className="promptAiText" onClick={promptAiClick}>
                                            替换
                                        </span>
                                    </div>
                                    <Button className="h-8 w-16 rounded-lg" onClick={() => setAiVisible(false)}>
                                        退出
                                    </Button>
                                </div>
                            </div>
                        </PortalFollowerContent>
                    </PortalFollower>
                </div>
                {inputItems.map((item, index) => (
                    <div key={item.id} className="relative flex items-center">
                        <TextArea
                            className="bg-white rounded-lg border-none min-h-16 px-3 py-2 w-full"
                            value={item.value}
                            onChange={(value) => handleInputChange(index, value)}
                            // onBlur={() => handleBlur()}
                            placeholder={`请输入`}
                            maxLength={100}
                        />
                    </div>
                ))}
            </div>
            {children && <div className="mt-4 flex items-start">{children}</div>}
        </div>
    );
};

export default React.memo(Item);
