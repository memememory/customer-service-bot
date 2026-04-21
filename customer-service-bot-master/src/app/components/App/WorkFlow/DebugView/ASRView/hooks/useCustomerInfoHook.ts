'use client';

import { fetchCommonCustomerInfo } from '@/services/debug';
import { Message } from '@arco-design/web-react';
import { useCallback, useEffect, useRef, useState } from 'react';

export type CustomerInfoType = {
    id: string;
    precis: string;
    content: string;
};

export const useCustomerInfoHook = () => {
    // 当前选择的会话id
    const [customerId, setCustomerId] = useState(undefined);
    // 当前会话使用的用户信息id
    const currentCustomerId = useRef(undefined);
    const [customersList, setCustomersList] = useState([]);

    // 清空数据
    const clearCustomerInfo = useCallback(() => {
        setCustomerId(undefined);
        currentCustomerId.current = undefined;
    }, [customerId]);

    // 获取列表数据
    const getData = useCallback(async () => {
        let data = await fetchCommonCustomerInfo();
        setCustomersList(data.customers);
    }, [customersList]);

    // 设置当前使用的客户信息id
    const setCurrentCustomerId = useCallback(() => {
        currentCustomerId.current = customerId;
    }, [customerId]);

    // 获取客户信息id
    const getCustomerId = useCallback(() => {
        return customerId;
    }, [customerId]);

    // 校验id是否变化
    const validCustomerId = useCallback(() => {
        if (!customerId) {
            Message.warning('Please select a customer first.');
            return false;
        }

        if (currentCustomerId.current && customerId !== currentCustomerId.current) {
            Message.warning('Customer info updated, please create a new conversation.');
            return false;
        }

        return true;
    }, [customerId, currentCustomerId]);

    useEffect(() => {
        getData();
    }, []);
    return {
        customerId,
        customersList,
        setCustomerId,
        setCurrentCustomerId,
        getCustomerId,
        clearCustomerInfo,
        validCustomerId,
    };
};
