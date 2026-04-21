'use client';

import { useTranslation } from 'react-i18next';
import { Dropdown, Input, Menu, Button } from '@arco-design/web-react';
import { IconDown, IconTag } from '@arco-design/web-react/icon';

const InputSearch = Input.Search;

const tagList = (
    <Menu>
        <Menu.Item key="1">Beijing</Menu.Item>
        <Menu.Item key="2">Shanghai</Menu.Item>
        <Menu.Item key="3">Guangzhou</Menu.Item>
    </Menu>
);

const FilterWidget = () => {
    const { t } = useTranslation();
    return (
        <>
            <div className="ml-4">
                <InputSearch allowClear placeholder={t('common.operation.search')} />
            </div>
            <div className="ml-4">
                <Dropdown droplist={tagList} trigger="click" position="br">
                    <div className="flex h-full px-2 items-center cursor-pointer rounded duration-300 hover:bg-zinc-150">
                        <IconTag className="mr-1 mt-[2px]" />
                        <span>{t('common.tag.placeholder')}</span>
                        <IconDown className="ml-1" />
                    </div>
                </Dropdown>
            </div>
        </>
    );
};

export default FilterWidget;
