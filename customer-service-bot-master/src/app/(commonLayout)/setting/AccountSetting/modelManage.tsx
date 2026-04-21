'use client';

import { useTranslation } from 'react-i18next';
import { IconSettings, IconPlus, IconPlusCircle } from '@arco-design/web-react/icon';
import IconCubeOutline from '@/assets/icons/cubeOutline.svg';
import { Form, Tag, Select, Message, Grid, Switch, Radio, Collapse, Space, Button, Input, InputNumber, Dropdown } from '@arco-design/web-react';
const FormItem = Form.Item;
const CollapseItem = Collapse.Item;
const Row = Grid.Row;
const Col = Grid.Col;
import CollapseCard from '@/app/components/Widget/CollapseCard';
import CollapseCardItem from '@/app/components/Widget/CollapseCard/CollapseCardItem';
const RadioGroup = Radio.Group;
import { useAppContext } from '@/context/AppContext';
import { useState, useEffect } from 'react';
const Option = Select.Option;
const rerankModeOptions = [{ provider: 'bge-reranker-large', model: 'bge-reranker-model' }];
import {
    providerModelList,
    agentAdd,
    providerList,
    providerAdd,
    providerModelChangeStatus,
    providerModelAdd,
    providerModelUpdate,
    defaultModel,
} from '@/services/user';
import { fetchAppList } from '@/services/app';
import ModalBox from '@/app/components/Widget/Modal';
import './style.css';
import ModelDefault from './modelDefault';
import { useLanguage } from '@/context/i18n';
import { formatModelType } from '@/app/components/ModelProvider/utils';

export default function ModelManage() {
    const { t } = useTranslation();
    const language = useLanguage();
    const { userInfo, selectGoupId } = useAppContext();
    const groupId = localStorage.getItem('group_id');
    const teamId = localStorage.getItem('team_id');
    const [providerData, setProviderData] = useState([]);
    const [providerModelData, setProviderModelData] = useState([]);
    const [visible, setVisible] = useState(false);
    const [form] = Form.useForm();
    const [addData, setAddData] = useState<any>(null);
    const [modelVisible, setModelVisible] = useState(false);
    const [formModel] = Form.useForm();
    const [defaultModelData, setDefaultModelData] = useState({}); // 模型默认数据
    const [modelData, setModelData] = useState<any>(null);
    const [modelSet, setModelSet] = useState(false);
    const onChange = (key: string) => {
        console.log('key:', key);
    };

    // 添加模型供应商
    const addProvider = (event, item) => {
        event.stopPropagation();
        setAddData(item);
        setVisible(true);
    };
    const onClose = () => {
        form.resetFields();
        setVisible(false);
        formModel.resetFields();
        setModelVisible(false);
    };
    const saveProvider = (changeValue) => {
        providerAdd({
            group_id: groupId,
            provider_name: addData.name,
            provider_param: changeValue,
        }).then((res) => {
            onClose();
            form.resetFields();
            getModelList();
            getProviderList();
        });
    };
    const getModelList = () => {
        providerModelList({
            model_type: '',
            group_id: groupId,
        }).then((res: any) => {
            setProviderModelData(res);
        });
    };
    const getProviderList = () => {
        providerList({
            group_id: groupId,
        }).then((res: any) => {
            // const filteredData = res.filter((item) => item.provider_type === 'user' && item.status === 'inactive');
            setProviderData(res);
        });
    };
    // 添加模型
    const addModel = (event, item) => {
        event.stopPropagation();
        const filteredData = providerData.find((data) => data.id === item.provider_id);
        console.log(item);
        form.setFieldsValue(item.provider_param);
        setDefaultModelData(item.provider_param);
        setModelData(filteredData);
        setModelVisible(true);
        setModelSet(false);
    };
    const editModel = (event, item, model) => {
        event.stopPropagation();
        const filteredData = providerData.find((data) => data.id === item.provider_id);
        form.setFieldsValue(model.model_properties);
        setDefaultModelData(model.model_properties);
        filteredData.modelSet_id = model.id;
        setModelData(filteredData);
        setModelSet(true);
        setModelVisible(true);
    };
    const saveModel = (changeValue) => {
        if (modelSet) {
            providerModelUpdate({
                group_id: groupId,
                id: modelData.modelSet_id,
                model_param: changeValue,
            }).then((res) => {
                onClose();
                form.resetFields();
                getModelList();
            });
        } else {
            providerModelAdd({
                group_id: groupId,
                provider_id: modelData.id,
                model_name: changeValue.model_name,
                model_type: changeValue.model_type,
                model_param: changeValue,
            }).then((res) => {
                onClose();
                form.resetFields();
                getModelList();
            });
        }
    };

    const changeStatus = async (record) => {
        const newStatus = record.status === 'inactive' ? 'active' : 'inactive';
        const data = {
            id: record.id,
            status: newStatus,
            group_id: groupId,
        };
        const response = await providerModelChangeStatus(data);
        if (response) {
            setProviderModelData((prevData) =>
                prevData.map((item) => ({
                    ...item,
                    models: item.models.map((model) => (model.id === record.id ? { ...model, status: newStatus } : model)),
                }))
            );
        } else {
            // 处理更新失败的情况
            console.error('更新失败');
        }
    };

    useEffect(() => {
        getModelList();
        getProviderList();
    }, [selectGoupId]);

    const dropList = (
        <div>
            <div className="bg-white w-[300px] p-3 rounded-md border shadow-sm">
                {['llm', 'text_embedding', 'rerank'].map((item) => {
                    return (
                        <div className="mt-2 mb-2" key={item}>
                            <ModelDefault type={item} />
                        </div>
                    );
                })}
            </div>
        </div>
    );
    return (
        <>
            <div className="flex-1 p-6 overflow-y-auto">
                <div className="font-bold text-lg mr-4 overflow-hidden whitespace-nowrap ">{t('accountSettings.model.provider')}</div>
                <div className="mb-2 mt-2 flex justify-between items-center">
                    <div>{t('accountSettings.model.list')}</div>

                    <Dropdown droplist={dropList} trigger="click" position="br">
                        <div className="border pt-1 pb-1 pl-2 pr-2 rounded-lg cursor-pointer text-xs">系统模型设置</div>
                    </Dropdown>
                </div>
                {providerModelData.map((item) => {
                    return (
                        <div className="bg-gray-100 p-3 rounded border border-gray-200 mb-2" key={item.provider_id}>
                            <div className="mb-2 font-bold">{item.labels[language]}</div>
                            {/* <div className="mb-2 pb-2 border-b flex">
                                {[1, 2].map((item) => {
                                    return <div className="border rounded-md pl-1 pr-1 mr-2 text-xs text-gray-400">LLM</div>;
                                })}
                            </div> */}
                            <div className=" border-gray-200">
                                <CollapseCard onChange={onChange}>
                                    <CollapseCardItem
                                        header={
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    {item.models.length}
                                                    {t('accountSettings.model.num')}
                                                    {t('accountSettings.model.title')}
                                                </div>
                                                <Button
                                                    size="small"
                                                    onClick={(e) => addModel(e, item)}
                                                    icon={<IconPlusCircle />}
                                                    className="h-6 rounded-md bg-white group-hover:block "
                                                >
                                                    {t('accountSettings.model.add')}
                                                    {t('accountSettings.model.title')}
                                                </Button>
                                            </div>
                                        }
                                        name={'models'}
                                    >
                                        {item.models.map((model) => {
                                            return (
                                                <div className="flex items-center justify-between mb-2 group" key={model.id}>
                                                    <div className="flex items-center">
                                                        <div className="flex items-center justify-center w-6 h-6 mr-2  rounded border-[0.5px] border-black/5 bg-gray-50">
                                                            <IconCubeOutline className="w-3 h-3 fill-gray-400" />
                                                        </div>
                                                        <div className="text-xs text-gray-550 mr-2 ">{model.labels[language]}</div>
                                                        <div className="border rounded-md pl-1 pr-1 mr-1 text-xs text-gray-400">
                                                            {formatModelType(model.model_type)}
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center">
                                                        <Button
                                                            size="small"
                                                            type="outline"
                                                            icon={<IconSettings />}
                                                            className="h-6 rounded-md mr-3 bg-white hidden group-hover:block "
                                                            onClick={(e) => editModel(e, item, model)}
                                                        >
                                                            {t('accountSettings.model.set')}
                                                        </Button>

                                                        <Switch
                                                            size="small"
                                                            checked={model.status == 'active'}
                                                            onChange={() => changeStatus(model)}
                                                        />
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </CollapseCardItem>
                                </CollapseCard>
                            </div>
                        </div>
                    );
                })}
                <div className="mb-2 mt-4">+{t('accountSettings.model.addProvider')}</div>
                <div>
                    <Row className="grid-gutter-demo" gutter={24}>
                        {providerData.map((item) => {
                            return (
                                item.provider_type === 'user' &&
                                item.status === 'inactive' && (
                                    <Col span={8} key={item.id}>
                                        <div className="bg-gray-100 p-4 rounded-xl relative group mb-3">
                                            <div className="mb-2  font-bold">{item.labels[language]}</div>
                                            <div className="mb-2 mt-2 min-h-12">{item.descriptions[language]}</div>
                                            {item.supported_model_types.map((type) => {
                                                return (
                                                    <Tag color="white" bordered className="mr-1" key={type}>
                                                        <span className="text-black">{formatModelType(type)}</span>
                                                    </Tag>
                                                );
                                            })}
                                            <div className="absolute hidden group-hover:block w-full bg-black bg-opacity-50  rounded-xl bottom-0 left-0 p-4">
                                                <div className="flex items-center justify-center">
                                                    <Button
                                                        onClick={(e) => addProvider(e, item)}
                                                        size="small"
                                                        icon={<IconPlus />}
                                                        className="h-6 rounded-lg mr-3 bg-white hidden group-hover:block "
                                                    >
                                                        {t('accountSettings.model.add')}
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    </Col>
                                )
                            );
                        })}
                    </Row>
                </div>
            </div>
            <ModalBox visible={visible} alignCenter={false} onCancel={onClose} className="sm:min-w-[528px]" footer={null}>
                {addData && (
                    <div className="mb-4 text-base font-bold">
                        {' '}
                        {t('accountSettings.model.add')} {addData.labels[language]}
                    </div>
                )}
                <Form style={{ width: '100%' }} autoComplete="off" layout="vertical" form={form} onSubmit={saveProvider}>
                    {addData &&
                        addData.form_schemas.map((form) => {
                            return (
                                <FormItem
                                    label={form.labels[language]}
                                    field={form.variable}
                                    rules={[{ required: form.variable !== 'proxy', message: `${form.labels[language]}` }]}
                                    key={form.variable}
                                >
                                    <Input placeholder={form.placeholders[language]} className="rounded-md" />
                                </FormItem>
                            );
                        })}
                    <FormItem className="flex justify-end items-center mb-0">
                        <Button className="h-7 w-16" onClick={onClose}>
                            {t('accountSettings.content.cancle')}
                        </Button>
                        <Button className="h-7 w-16 ml-3" type="primary" htmlType="submit">
                            {t('accountSettings.content.confirm')}
                        </Button>
                    </FormItem>
                </Form>
            </ModalBox>
            <ModalBox visible={modelVisible} alignCenter={false} onCancel={onClose} className="sm:min-w-[528px]" footer={null}>
                <div className="mb-4 text-base font-bold">
                    {modelSet ? t('accountSettings.model.edit') : t('accountSettings.model.add')}
                    {t('accountSettings.model.title')}
                </div>
                <Form
                    style={{ width: '100%' }}
                    autoComplete="off"
                    layout="vertical"
                    form={formModel}
                    onSubmit={saveModel}
                    initialValues={defaultModelData}
                >
                    {/* //不能编辑 */}
                    {!modelSet && (
                        <>
                            <FormItem label="Model Name" field="model_name" rules={[{ required: true }]}>
                                <Input placeholder={t('appAnnotation.editModal.placeholder')} className="rounded-md" />
                            </FormItem>
                            <FormItem label="Model Type" field="model_type" rules={[{ required: true }]}>
                                <Radio.Group name="card-radio-group" direction="vertical" style={{ width: '100%' }}>
                                    {['llm', 'text_embedding', 'rerank'].map((item) => {
                                        return (
                                            <Radio key={item} value={item}>
                                                {({ checked }) => {
                                                    return (
                                                        <Space className={`custom-radio-card ${checked ? 'custom-radio-card-checked' : ''}`}>
                                                            <div className={'custom-radio-card-mask'}>
                                                                <div className="custom-radio-card-mask-dot"></div>
                                                            </div>
                                                            <div>{item}</div>
                                                        </Space>
                                                    );
                                                }}
                                            </Radio>
                                        );
                                    })}
                                </Radio.Group>
                            </FormItem>
                        </>
                    )}

                    {modelData &&
                        modelData.model_form_schemas.map((form) => {
                            return (
                                <FormItem
                                    label={form.labels[language]}
                                    field={form.variable}
                                    rules={[{ required: form.variable !== 'proxy', message: `${form.labels[language]}` }]}
                                    key={form.variable}
                                >
                                    <InputNumber
                                        defaultValue={defaultModelData[form.variable]}
                                        placeholder={form.placeholders[language]}
                                        className="rounded-md"
                                    />
                                </FormItem>
                            );
                        })}
                    {modelData &&
                        modelData.form_schemas.map((form) => {
                            return (
                                <FormItem
                                    label={form.labels[language]}
                                    field={form.variable}
                                    rules={[{ required: form.variable !== 'proxy', message: `${form.labels[language]}` }]}
                                    key={form.variable}
                                >
                                    <Input
                                        defaultValue={defaultModelData[form.variable]}
                                        placeholder={form.placeholders[language]}
                                        className="rounded-md"
                                    />
                                </FormItem>
                            );
                        })}
                    <FormItem className="flex justify-end items-center mb-0">
                        <Button className="h-7 w-16" onClick={onClose}>
                            {t('accountSettings.content.cancle')}
                        </Button>
                        <Button className="h-7 w-16 ml-3" type="primary" htmlType="submit">
                            {t('accountSettings.content.confirm')}
                        </Button>
                    </FormItem>
                </Form>
            </ModalBox>
        </>
    );
}
