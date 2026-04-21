'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useBoolean } from 'ahooks';
import { Button, Message, Modal, Grid, TableColumnProps } from '@arco-design/web-react';
const Row = Grid.Row;
const Col = Grid.Col;
import { formatLocaleTime } from '@/utils/dayjs';
import ModalBox from '@/app/components/Widget/Modal';
import CopyBtn from '@/app/components/Widget/CopyBtn';
import DeleteBtn from '@/app/components/Widget/DeleteButton';

import useRequest from '@/hooks/useRequest';
import { createAppKey, fetchAppKeyList, deleteAppKey } from '@/services/app';

type AppIframeModalProps = {
    visible: boolean;
    appId: string;
    // onSuccess: (appInfo: AppInfo) => void;
    onClose: () => void;
};

const AppIframeModal = ({ visible, appId, onClose }: AppIframeModalProps) => {
    const { t } = useTranslation();

    const onCloseModal = () => {
        onClose && onClose();
    };

    return (
        <>
            <ModalBox visible={visible} style={{ width: 600 }} title="嵌入到网站中" onCancel={onCloseModal} footer={null}>
                <div>选择一种方式将聊天应用嵌入到你的网站中</div>
                <div>
                    <Row className="grid-gutter-demo" gutter={24}>
                        <Col span={8}>
                            <div className="h-40">col - 12</div>
                        </Col>
                        <Col span={8}>
                            <div>col - 12</div>
                        </Col>
                        <Col span={8}>
                            <div>col - 12</div>
                        </Col>
                    </Row>
                </div>
            </ModalBox>
        </>
    );
};

export default AppIframeModal;
