'use client';

import { useCallback, useRef, useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Modal, Message, Tabs, Grid, Spin } from '@arco-design/web-react';
const Row = Grid.Row;
const Col = Grid.Col;
import classNames from '@/utils/classnames';
import { AppInfo } from '@/types/app';
import { useAppContext } from '@/context/AppContext';
import NotifyAgent from '@/assets/icons/notifyAgent.svg';
import TaskAgent from '@/assets/icons/taskAgent.svg';
import NotifyAgentIcon from '@/assets/icons/notifyAgentIcon.svg';
import TaskAgentIcon from '@/assets/icons/taskAgentIcon.svg';
import { IconSettings, IconPlus, IconPlusCircle } from '@arco-design/web-react/icon';
import ModalBox from '@/app/components/Widget/Modal';
import './style.css';
import { getBotTemplate, createBotTemplate, createApp } from '@/services/app';

type AppCreateModalProps = {
    createType: string; //创建类型 ，语音，文本
    visible: boolean;
    onSuccess: (appInfo: AppInfo) => void;
    onClose: () => void;
};

const CreateModal = ({ createType, visible, onSuccess, onClose }: AppCreateModalProps) => {
    const { t } = useTranslation();
    const { userInfo, selectGoupId, selectTeamId } = useAppContext();
    const [taskType, setTaskType] = useState('single'); // 任务类型， 多任务，单任务
    const [data, setData] = useState([]);
    const [list, setList] = useState([]);
    const onCloseModal = () => {
        onClose && onClose();
    };

    const tabs = [
        {
            title: '单任务型Agent',
            icon: <NotifyAgent />,
            key: 'single',
        },
        {
            title: '多任务型Agent',
            icon: <TaskAgent />,
            key: 'multi',
        },
    ];

    const changeTaskType = (type, res?) => {
        setTaskType(type);
        let oldList = res ? res : data;
        let list = oldList.filter((item) => item.type === `${type}|${createType}`);
        setList(list);
    };
    const add = () => {
        let data = {
            name: createType === 'text' ? t('common.menus.agentTypes.text') : t('common.menus.agentTypes.asr'),
            mode: `${taskType}|${createType}`,
            description: '',
            group_id: localStorage.getItem('group_id'),
            team_id: localStorage.getItem('team_id'),
            permission: 'all_team_members',
            partial_members: [],
        };
        createApp(data).then((res: any) => {
            Message.success(t('common.api.createSuccess'));
            onSuccess && onSuccess(res);
        });
    };
    const [addTemplateLoading, setAddTemplateLoading] = useState(false);
    const addTemplate = useCallback(
        async (type, id) => {
            let data = {
                name: createType === 'text' ? t('common.menus.agentTypes.text') : t('common.menus.agentTypes.asr'),
                mode: type,
                description: '',
                group_id: localStorage.getItem('group_id'),
                team_id: localStorage.getItem('team_id'),
                permission: 'all_team_members',
                partial_members: [],
                template_id: id,
            };
            try {
                setAddTemplateLoading(true);
                let res: any = await createBotTemplate(data);
                Message.success(t('common.api.createSuccess'));
                onSuccess && onSuccess(res);
            } catch (error) {
            } finally {
                setAddTemplateLoading(false);
            }
        },
        [addTemplateLoading]
    );
    useEffect(() => {
        getBotTemplate({}).then((res: any) => {
            if (res) {
                setData(res);
                changeTaskType('single', res);
            }
        });
    }, []);

    return (
        <ModalBox className="sm:min-w-[528px] w-[824px] rounded-xl" visible={visible} onCancel={onCloseModal} footer={null}>
            <Spin loading={addTemplateLoading}>
                <div className="sm:min-w-[528px] w-[824px] rounded-xl">
                    <div className="text-left font-semibold leading-6 text-neutral-850">选择模板</div>
                    <div className="mt-4">
                        {/* <div className="flex items-center mb-4">
                            {tabs.map((item, index) => (
                                <div
                                    key={item.key}
                                    className={`createIcon flex items-center leading-5 px-3 py-2 rounded-md mr-2 cursor-pointer hover:text-[#2563EB] ${
                                        taskType === item.key ? 'bg-[#ECF3FF] text-[#2563EB]' : 'bg-white text-[#4E5969]'
                                    }`}
                                    onClick={() => {
                                        changeTaskType(item.key);
                                    }}
                                >
                                    <i className={classNames('mr-2', taskType === item.key && 'active')}> {item.icon}</i>
                                    {item.title}
                                </div>
                            ))}
                        </div> */}
                        <Row className="grid-gutter-demo" gutter={[16, 16]}>
                            <Col span={8}>
                                <div className="cursor-pointer  h-[230px] bg-[#F7F8FA] px-6 py-4 rounded-xl hover:bg-[#F0F5FF]" onClick={add}>
                                    <div className="w-12 p-3 rounded-lg bg-[#ECF3FF] mb-4 ">
                                        <IconPlus className="w-6 h-6 text-[#2563EB]" />
                                    </div>
                                    <div className="leading-[22px] text-[#252525]">{t('common.menus.new')}</div>
                                    <div className="leading-[22px] text-[#4E5969]">{t('common.menus.newVoiceAgent')}</div>
                                </div>
                            </Col>
                            {/* {list.map((m) => (
                                <Col span={8} key={m.id}>
                                    <div
                                        className=" cursor-pointer h-[230px] bg-[#F7F8FA] px-6 py-4 rounded-xl hover:bg-[#F0F5FF]"
                                        onClick={() => {
                                            addTemplate(m.type, m.id);
                                        }}
                                    >
                                        <div className="w-12 p-3 mb-4 rounded-lg bg-[#ECF3FF]">
                                            {taskType === 'single' ? <NotifyAgentIcon className="w-6 h-6" /> : <TaskAgentIcon className="w-6 h-6" />}
                                        </div>
                                        <div className="leading-[22px]  text-[#252525]">{m.name}</div>
                                        <div className="leading-[22px] text-[#4E5969]">{m.description}</div>
                                    </div>
                                </Col>
                            ))} */}
                        </Row>
                    </div>
                </div>
            </Spin>
        </ModalBox>
    );
};

export default CreateModal;
