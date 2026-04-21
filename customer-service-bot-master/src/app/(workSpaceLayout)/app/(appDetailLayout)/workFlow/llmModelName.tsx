'use client';
import { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Tag, Form, Input, Table, TableColumnProps, Button, Message } from '@arco-design/web-react';
import ModalBox from '@/app/components/Widget/Modal';
import { useLanguage } from '@/context/i18n';
import { useProviderContext } from '@/context/ProviderContext';
import '../index.css';
import ItemComponent from '@arco-design/web-react/es/List/item';
type AppEditModalProps = {
    modelConfig: any;
};

const LlmModelName = ({ modelConfig }: AppEditModalProps) => {
    const { t } = useTranslation();
    const language = useLanguage();
    const { textGenerationModelList } = useProviderContext();
    let data = null;
    textGenerationModelList.map((item) => {
        item.models.map((model) => {
            if (modelConfig.model_id === model.id) {
                data = model.labels;
            }
        });
    });
    return <div className=" text-sm">{data && data[language]}</div>;
};

export default LlmModelName;
