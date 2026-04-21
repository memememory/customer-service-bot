import { ChatDataContext } from '@/app/(workSpaceLayout)/app/(appDetailLayout)/chatDataContext';
import { logsList } from '@/services/app';
import { updateConversationName } from '@/services/debug';
import { Input, Message, Select, Button } from '@arco-design/web-react';
import { IconEdit, IconSave } from '@arco-design/web-react/icon';
import { forwardRef, memo, useContext, useImperativeHandle, useState } from 'react';
import { RUN_TYPE } from '../type';

export interface ChildComponentRef {
    resetSelectOptions: (data?: { name: string }) => void;
    changeSelectValue: (id: string, name: string) => void;
}

interface ChildComponentProps {
    onSelectChange: (data: { id: string; name: string }, isHistory: boolean) => void;
    runType: RUN_TYPE;
}

/**
 * 会话名称组件
 * 内容：
 * 1、展示会话名称
 * 2、修改当前会话名称
 * 3、选择历史会话
 * @param appDetail
 * @returns
 */

/**
 * 父组件点击新建按钮时，子组件需要更新select组件枚举选项为[{label:'未命名Test',value:'temp'}]，并且设置当前选中项为temp
 * 父组件点击拨打电话按钮时，会触发父组件conversation_id状态发生变化，当父组件conversation_id状态有变化，会调用子组件的方法changeSelectValue,传入（conversation_id和conversation_name）到子组件。 将conversation_id和conversation_name替换子组件的select组件的枚举项，更新子组件的select组件选中值为新的conversation_id。
 * 子组件的select组件点击下拉时，拉取历史记录列表，筛选掉当前选中的value值的元素，然后进行拼接到子组件的select组件枚举项
 * 子组件的select组件如果选中了新枚举值，抛出事件到父组件进行监听，并传出conversationId出来。
 */
enum EDIT_TYPE {
    EDIT = 'EDIT',
    SAVE = 'SAVE',
}
const ConversationName = forwardRef<ChildComponentRef, ChildComponentProps>((props, ref) => {
    const { botId } = useContext(ChatDataContext);
    const [conversationName, setConversationName] = useState('temp');
    const [historyConversationList, setHistoryConversationList] = useState([{ label: '未命名Test', value: 'temp' }]);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [tempConversationName, setTempConversationName] = useState('');

    const [editType, setEditType] = useState(EDIT_TYPE.EDIT);

    // 暴露方法给父组件
    useImperativeHandle(ref, () => ({
        resetSelectOptions: (data?: { name: string }) => {
            const tempOptions = [{ label: (data && data.name) || '未命名Test', value: 'temp' }];
            setHistoryConversationList(tempOptions);
            setConversationName('temp');
            // 恢复状态
            setEditType(EDIT_TYPE.EDIT);
        },
        changeSelectValue: (id: string, name: string) => {
            // 如果传空值，则使用默认文案
            const newOptions = [{ label: name || '未命名Test', value: id || 'temp' }];
            setHistoryConversationList(newOptions);
            setConversationName(newOptions[0].value);
            // 恢复状态
            setEditType(EDIT_TYPE.EDIT);
        },
    }));

    // 处理选择历史会话
    const handleHistoryConversation = (value: string) => {
        setConversationName(value);
        let item = historyConversationList.find((i) => i.value === value);
        props.onSelectChange({ id: item.value, name: item.label }, true);
    };

    // 点击进行拉取最新数据
    const handleSelectFocus = (visible: boolean) => {
        if (visible && !historyLoading) {
            fetchOptions(); // 如果选项为空或正在加载，则重新加载数据
        }
    };

    const fetchOptions = async () => {
        if (!botId) {
            Message.warning('Unknown botId, please check the url');
            return;
        }

        setHistoryLoading(true);
        try {
            const data = await logsList({
                group_id: localStorage.getItem('group_id'),
                team_id: localStorage.getItem('team_id'),
                bot_id: botId,
                offset: 0,
                limit: 9999,
            });

            if (Array.isArray(data.list)) {
                let options = [];
                data.list.forEach((item: any | { name: string; conversation_id: string }) => {
                    options.push({
                        label: item.name,
                        value: item.conversation_id,
                    });
                });

                setHistoryConversationList((pre) => {
                    if (pre[0] && pre[0].value === 'temp') {
                        return [{ ...pre[0] }, ...options];
                    } else {
                        return options;
                    }
                });
            }
        } catch (error) {
            Message.error(`Failed to fetch history conversations: ${error}`);
        } finally {
            setHistoryLoading(false);
        }
    };

    // 保存会话名称
    const handleSaveName = async () => {
        if (tempConversationName === '') {
            Message.warning('Please input conversation name first.');
            return;
        }

        if (tempConversationName.length > 100) {
            Message.warning('Conversation name length must be less than 100.');
            return;
        }

        // 如果没有conversationName, 代表临时修改
        if (['', 'temp'].includes(conversationName)) {
            setHistoryConversationList([{ label: tempConversationName, value: 'temp' }]);
            props.onSelectChange({ id: '', name: tempConversationName }, false);
            return;
        } else {
            // 如果是有conversationName 代表修改存量会话信息功能
            // 保存功能
            await updateConversationName({
                conversation_id: conversationName,
                name: tempConversationName,
            });

            // 更新枚举展示
            await fetchOptions();
            props.onSelectChange({ id: conversationName, name: tempConversationName }, false);
        }

        setEditType(EDIT_TYPE.EDIT);
        setTimeout(() => {
            setTempConversationName('');
        });
    };
    // 编辑会话名称
    const handleEditName = () => {
        if (props.runType !== RUN_TYPE.STOP) {
            return;
        }

        setEditType(EDIT_TYPE.SAVE);
        let temp = historyConversationList.find((item) => item.value === conversationName);
        setTempConversationName(temp.label);
    };

    return (
        <div>
            {editType === EDIT_TYPE.EDIT && (
                <div className="flex items-center">
                    <Select
                        className="w-[200px] "
                        bordered={false}
                        onChange={handleHistoryConversation}
                        placeholder={`Select conversation record`}
                        value={conversationName}
                        options={historyConversationList}
                        onVisibleChange={handleSelectFocus}
                        loading={historyLoading}
                        disabled={props.runType !== RUN_TYPE.STOP}
                        showSearch={{ retainInputValue: true }}
                        filterOption={(inputValue, option) => option.props.children.toLowerCase().includes(inputValue.toLowerCase())}
                    ></Select>
                    <Button
                        className={'!text-[#4E5969] w-8 h-8 mr-1'}
                        onClick={handleEditName}
                        shape="circle"
                        size="small"
                        type="text"
                        icon={<IconEdit />}
                    ></Button>
                </div>
            )}
            {editType === EDIT_TYPE.SAVE && (
                <div className="flex items-center">
                    <Input
                        className={'w-[200px]'}
                        allowClear
                        placeholder="Please Enter"
                        value={tempConversationName}
                        disabled={props.runType !== RUN_TYPE.STOP}
                        onPressEnter={handleSaveName}
                        onBlur={handleSaveName}
                        onChange={(v) => setTempConversationName(v)}
                        suffix={<IconSave onClick={handleSaveName} />}
                    />
                </div>
            )}
        </div>
    );
});

export default memo(ConversationName);
