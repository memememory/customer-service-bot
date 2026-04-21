'use client';

import { useRef, memo, useState } from 'react';

import PageContent from '@/app/components/CommonLayout/PageContent';
import ContentHeader from '@/app/components/CommonLayout/ContentHeader';
import { Dropdown, Input, Menu, Button, Grid, Divider } from '@arco-design/web-react';
const Row = Grid.Row;
const Col = Grid.Col;
const InputSearch = Input.Search;
import { IconSettings, IconPlus, IconPlusCircle } from '@arco-design/web-react/icon';
import AgentList from './AgentList';
import { useTranslation } from 'react-i18next';
import { BiSolidMessageDetail } from 'react-icons/bi';
import { RiChatVoiceAiFill } from 'react-icons/ri';
import IconCreatLLM from '@/assets/icons/creatLLM.svg';
import IconCreatTTS from '@/assets/icons/creatTTS.svg';
import CreateModal from './CreateModal';
import CreateAppModal from '@/app/components/App/AppCreateModal';
import { AppInfo } from '@/types/app';

const Container = () => {
    const { t } = useTranslation();
    const [createVisible, setCreateVisible] = useState(false);
    const [createType, setCreateType] = useState('text');
    const containerRef = useRef<HTMLDivElement>(null);
    const agentListRef = useRef<{ onCreatedSuccess: (appInfo: any) => void }>(null);
    const [keyword, setKeyword] = useState('');
    const [searchKeyword, setSearchKeyword] = useState('');
    const [createAppVisible, setCreateAppVisible] = useState(false);

    const onClickTab = (flag) => {
        if (flag === 'voice') {
            setCreateType(flag);
            setCreateVisible(true);
        } else {
            setCreateAppVisible(true);
        }
    };
    const handleSearch = () => {
        setSearchKeyword(keyword);
    };
    const dropList = (
        <div className="bg-white border border-[#E5E6EB]  p-2 rounded-xl flex">
            <div className=" w-[200px] p-4 cursor-pointer rounded-lg hover:bg-[#F7F8FA]" onClick={() => onClickTab('text')}>
                <div className="w-12 p-3 mb-2 rounded-lg bg-indigo-50">
                    <BiSolidMessageDetail className="w-6 h-6 text-indigo-600" />
                </div>
                <div className="leading-[22px] font-semibold text-[#252525]">{t('common.menus.agentTypes.text')}</div>
                {/* <div className="leading-[22px]  text-[#4E5969]">{t('common.menus.agentTypes.textDescription')}</div> */}
            </div>
            <Divider type="vertical" className=" mx-0 mt-4 h-[126px]" />
            <div className=" w-[200px] p-4  cursor-pointer  rounded-lg hover:bg-[#F7F8FA]" onClick={() => onClickTab('voice')}>
                <div className="w-12 p-3 mb-2 rounded-lg bg-sky-50">
                    <RiChatVoiceAiFill className="w-6 h-6 text-primary-600" />
                </div>
                <div className="leading-[22px] font-semibold text-[#252525]">{t('common.menus.agentTypes.asr')}</div>
                {/* <div className="leading-[22px] text-[#4E5969]">{t('common.menus.agentTypes.asrDescription')}</div> */}
            </div>
        </div>
    );

    return (
        <PageContent ref={containerRef} className="overflow-y-auto">
            <ContentHeader
                className="sticky top-0 left-0 right-0 z-10 h-16 px-6 pt-6 pb-2 shrink-0 backdrop-blur-md bg-white/80"
                moduleTitle={t('common.menus.apps')}
            >
                <div className="flex">
                    <div className="mr-4">
                        <InputSearch
                            className="bg-white w-[180px] rounded-lg agentSearch"
                            placeholder={t('common.placeholder.search')}
                            value={keyword}
                            onChange={(value) => setKeyword(value)}
                            onPressEnter={handleSearch}
                        />
                    </div>

                    <Dropdown droplist={dropList} position="br" trigger="click">
                        <Button type="primary" className="rounded-lg" icon={<IconPlus />}>
                            {t('common.menus.newAgent')}
                        </Button>
                    </Dropdown>
                </div>
            </ContentHeader>
            <AgentList ref={agentListRef} containerRef={containerRef} keyword={searchKeyword} />
            {createVisible && (
                <CreateModal
                    createType={createType}
                    visible={createVisible}
                    onClose={() => setCreateVisible(false)}
                    onSuccess={(newAppInfo) => {
                        setCreateVisible(false);
                        agentListRef.current?.onCreatedSuccess(newAppInfo);
                    }}
                />
            )}
            {createAppVisible && (
                <CreateAppModal
                    visible={createAppVisible}
                    onClose={() => setCreateAppVisible(false)}
                    onSuccess={(newAppInfo) => {
                        setCreateAppVisible(false);
                        agentListRef.current?.onCreatedSuccess(newAppInfo);
                    }}
                />
            )}
        </PageContent>
    );
};

export default memo(Container);
