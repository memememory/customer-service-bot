'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

import { Form, Input, Checkbox, Link as LinkBtn, Button, Space } from '@arco-design/web-react';
import { FormInstance } from '@arco-design/web-react/es/Form';
import { IconLock, IconUser } from '@arco-design/web-react/icon';

import useRequest from '@/hooks/useRequest';
import { agentLogin } from '@/services/user';
import { setToken } from '@/common/auth';
import { USER_ERROR_CODE } from '@/common/errorCode';
import style from './style/index.module.css';
import { generateDynamicKey, encryptAES128 } from '@/utils/aesCrypto';

export default function LoginForm() {
    const { t } = useTranslation();
    const router = useRouter();

    const formRef = useRef<FormInstance>();
    const [errorMessage, setErrorMessage] = useState('');

    const { runAsync: loginRequest, loading } = useRequest(agentLogin, {
        silent: true,
        onSuccess: (data: { jwt: string }) => {
            setToken(data.jwt);

            // 登录成功后，跳转至工作台
            router.push('/liveChat');
        },
        onError: (err: any) => {
            if (err?.code in USER_ERROR_CODE) {
                setErrorMessage(t(USER_ERROR_CODE[err.code]));
            } else {
                setErrorMessage(err?.message);
            }
        },
    });

    const onSubmitLogin = async () => {
        try {
            const values = await formRef.current.validate();
            // 生成密钥
            const key = await generateDynamicKey('');
            let data = {
                email: await encryptAES128(values.email, key),
                password: await encryptAES128(values.password, key),
            };
            loginRequest(data);
        } catch (err) {
            console.error('[LoginForm - onSubmitLogin] err:', err);
        }
    };

    return (
        <div className={style['login-form-wrapper']}>
            <div className={style['login-form-title']}>{t('user.login.title')}</div>
            <div className={style['login-form-error-msg']}>{errorMessage}</div>
            <Form className={style['login-form']} layout="vertical" ref={formRef} >
                <Form.Item field="email" rules={[{ required: true, message: t('user.login.emailPlaceholder') }]}>
                    <Input prefix={<IconUser />} placeholder={t('user.login.emailPlaceholder')} onPressEnter={onSubmitLogin} />
                </Form.Item>
                <Form.Item field="password" rules={[{ required: true, message: t('user.login.passwordPlaceholder') }]}>
                    <Input.Password prefix={<IconLock />} placeholder={t('user.login.passwordPlaceholder')} onPressEnter={onSubmitLogin} />
                </Form.Item>
                <Space size={4} direction="vertical">
                    <Button type="primary" long onClick={onSubmitLogin} loading={loading}>
                        {t('user.login.loginBtn')}
                    </Button>
                    <div className="flex items-center justify-between">
                        <Link href="/forget">
                            <LinkBtn>{t('user.login.forgetLink')}</LinkBtn>
                        </Link>
                        <Link href="/register">
                            <LinkBtn>{t('user.login.registerLink')}</LinkBtn>
                        </Link>
                    </div>
                </Space>
            </Form>
        </div>
    );
}
