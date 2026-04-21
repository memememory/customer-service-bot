'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

import { Form, Input, Checkbox, Link as LinkBtn, Button, Space, Tabs, Typography } from '@arco-design/web-react';
import { FormInstance } from '@arco-design/web-react/es/Form';
import { IconLock, IconMobile, IconUser } from '@arco-design/web-react/icon';

import useRequest from '@/hooks/useRequest';
import { login } from '@/services/user';
import { setToken } from '@/common/auth';
import { USER_ERROR_CODE } from '@/common/errorCode';
import style from './style/index.module.css';
import { generateDynamicKey, encryptAES128 } from '@/utils/aesCrypto';
import { useSearchParams } from 'next/navigation';
import { Message } from '@arco-design/web-react';
import { useUm } from '@/hooks/useUm';
const TabPane = Tabs.TabPane;
const EMAIL = 'EMAIL';
const UM = 'UM';
export default function LoginForm({ title }: { title: string }) {
    const { t } = useTranslation();
    const router = useRouter();
    const searchParams = useSearchParams();

    const formRef = useRef<FormInstance>();
    const [errorMessage, setErrorMessage] = useState('');

    const { runAsync: loginRequest, loading } = useRequest(login, {
        silent: true,
        onSuccess: (data: { jwt: string }) => {
            setToken(data.jwt);
            if (searchParams.get('originalUrl')) {
                handleCommonLogin(data.jwt);
            } else {
                // bot内部正常登录
                // 登录成功后，跳转至工作台
                router.push('/app/list');
            }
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

    // 通用登录逻辑处理
    const handleCommonLogin = (jwt: string) => {
        const originalUrl = searchParams.get('originalUrl');
        const isValidUrl = (url) => {
            try {
                const decodedUrl = decodeURIComponent(url);
                const parsedUrl = new URL(decodedUrl);
                return true;
            } catch (error) {
                console.error('Invalid URL:', error);
                return false;
            }
        };

        if (isValidUrl(originalUrl)) {
            let redirectUrl = originalUrl;
            redirectUrl = `${redirectUrl}${redirectUrl.includes('?') ? `&jwt=${jwt}` : `?jwt=${jwt}`}`;
            location.href = redirectUrl;
        } else {
            Message.error(t('user.login.redirectUrlError'));
        }
    };

    const { loginIn: loginInUm } = useUm();
    const handleLoginInUM = () => {
        // 判断当前是否有第三方跳转链接
        let originalUrl = searchParams.get('originalUrl');
        loginInUm(originalUrl);
    };

    const handleTabChange = (val: string) => {
        if (val === UM) {
            handleLoginInUM();
        }
    };
    return (
        <div className={style['login-form-wrapper']}>
            {errorMessage && <div className={style['login-form-error-msg']}>{errorMessage}</div>}
            <Form className={style['login-form']} layout="vertical" ref={formRef}>
                <Tabs defaultActiveTab={EMAIL} onChange={handleTabChange}>
                    <TabPane key={EMAIL} title={t('user.login.emailLoginTitle')}>
                        <div className="w-full h-44">
                            <Form.Item field="email" rules={[{ required: true, message: t('user.login.emailPlaceholder') }]}>
                                <Input
                                    prefix={<IconUser />}
                                    size="large"
                                    placeholder={t('user.login.emailPlaceholder')}
                                    onPressEnter={onSubmitLogin}
                                />
                            </Form.Item>
                            <Form.Item field="password" rules={[{ required: true, message: t('user.login.passwordPlaceholder') }]}>
                                <Input.Password
                                    prefix={<IconLock />}
                                    size="large"
                                    placeholder={t('user.login.passwordPlaceholder')}
                                    onPressEnter={onSubmitLogin}
                                />
                            </Form.Item>
                            <div className="flex items-center justify-between mt-4">
                                <Link href="/register">
                                    <LinkBtn>{t('user.login.registerLink')}</LinkBtn>
                                </Link>
                                <Link href="/forget">
                                    <LinkBtn>{t('user.login.forgetLink')}</LinkBtn>
                                </Link>
                            </div>
                        </div>
                    </TabPane>
                    {/* <TabPane key='mobile' title={t('user.login.mobileLoginTitle')}>
                        <div className='w-full h-44'>
                            <Form.Item field="mobile" rules={[{ required: true, message: t('user.login.mobilePlaceholder') }]}>
                                <Input prefix={<IconMobile />} size='large' placeholder={t('user.login.mobilePlaceholder')} onPressEnter={onSubmitLogin} />
                            </Form.Item>
                            <Form.Item field="mobilePassword" rules={[{ required: true, message: t('user.login.mobilePasswordPlaceholder') }]}>
                                <Input.Password size='large' prefix={<IconLock />} placeholder={t('user.login.mobilePasswordPlaceholder')} onPressEnter={onSubmitLogin} />
                            </Form.Item>
                        </div>
                    </TabPane> */}
                    {/* <TabPane key={UM} title={t('user.login.umLoginTitle')}>
                        <div className="w-full h-44"></div>
                    </TabPane> */}
                </Tabs>
            </Form>
            <Space size={4} direction="vertical">
                <Button type="primary" size="large" long onClick={onSubmitLogin} loading={loading} className="w-[360px] rounded-lg">
                    {t('user.login.loginBtn')}
                </Button>
            </Space>
        </div>
    );
}
