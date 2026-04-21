'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Link from 'next/link';

import { Form, Input, Checkbox, Link as LinkBtn, Button, Grid, Space, Message } from '@arco-design/web-react';
import { FormInstance } from '@arco-design/web-react/es/Form';

// import VerifyCode from './VerifyCode';
import ResultPage from './Result';
import { useCountdown } from '@/hooks/useCountdown';
import useRequest from '@/hooks/useRequest';
import { forgetPassword, getMailVerifyCode } from '@/services/user';
import { setToken } from '@/common/auth';
import { USER_ERROR_CODE } from '@/common/errorCode';

import style from './style.module.css';
import { generateDynamicKey, encryptAES128 } from '@/utils/aesCrypto';

export default function RegisterForm() {
    const { t } = useTranslation();

    const formRef = useRef<FormInstance>();

    const [isSuccess, setIsSuccess] = useState(false);
    const { runAsync: forgetPasswordRequest, loading } = useRequest(forgetPassword, {
        silent: true,
        onSuccess: (data: { jwt: string }) => {
            setToken(data.jwt);
            setIsSuccess(true);
        },
        onError: (err: any) => {
            setIsSuccess(false);
            if (err?.code in USER_ERROR_CODE) {
                Message.error(t(USER_ERROR_CODE[err.code]));
            } else {
                Message.error(err?.message);
            }
        },
    });

    const onSubmitReset = async () => {
        try {
            const values = await formRef.current.validate();
            const key = await generateDynamicKey(values.verifyCode);
            let data = {
                email: await encryptAES128(values.email, key),
                newPassword: await encryptAES128(values.newPassword, key),
                verifyCode: values.verifyCode,
            };
            forgetPasswordRequest(data);
        } catch (err) {
            console.error('[ForgetForm - onSubmitReset] err:', err);
        }
    };

    const { counting, count, startCountdown } = useCountdown();

    const onClickCode = async () => {
        try {
            const values = await formRef.current.validate(['email']);
            const key = await generateDynamicKey('');
            let data = await encryptAES128(values.email, key);
            getMailVerifyCode(data);
            startCountdown();
        } catch (err) {
            console.error('[ForgetForm - onClickCode] err:', err);
        }
    };
    // 密码格式校验规则，要求包含字母、数字和特殊字符
    const passwordRegex = new RegExp(
        "^(?![^a-zA-Z]+$)(?!D+$)(?![a-zA-Z0-9]+$).{8,20}$"
    );
    return (
        <div className={style.registerContainer}>
            <div className={style.registerFormWrapper}>
                {isSuccess ? (
                    <ResultPage />
                ) : (
                    <Form className={style.registerForm} layout="vertical" ref={formRef}>
                        <Form.Item label="&nbsp;">
                            <div className={style.registerFormTitle}>{t('user.login.forgetTitle')}</div>
                        </Form.Item>
                        <Form.Item label={t('user.login.email')} field="email" rules={[{ required: true, message: t('user.login.emailRequired') }]}>
                            <Input placeholder={t('user.login.emailPlaceholder')} onPressEnter={onSubmitReset} />
                        </Form.Item>
                        <Form.Item
                            label={t('user.login.newPassword')}
                            field="newPassword"
                            required
                            rules={[
                                {
                                    validator(value, cb) {
                                        if (!passwordRegex.test(value)) {
                                            return cb('8-20个字符，必须包含字母、数字、特殊符号');
                                        }

                                        return cb();
                                    },
                                },
                            ]}
                        >
                            <Input.Password placeholder={t('user.login.newPasswordPlaceholder')} onPressEnter={onSubmitReset} />
                        </Form.Item>
                        <Form.Item className="mb-0" label={t('user.login.verifyCode')} required>
                            <Grid.Row gutter={8}>
                                <Grid.Col span={16}>
                                    <Form.Item field="verifyCode" rules={[{ required: true, message: t('user.login.verifyCodeRequired') }]}>
                                        <Input placeholder={t('user.login.verifyCodePlaceholder')} />
                                    </Form.Item>
                                </Grid.Col>
                                <Grid.Col span={8}>
                                    <Form.Item>
                                        <Button long onClick={onClickCode} disabled={counting}>
                                            {counting ? `${count}s` : t('user.login.getVerifyCode')}
                                        </Button>
                                    </Form.Item>
                                </Grid.Col>
                            </Grid.Row>
                        </Form.Item>
                        <Form.Item label="&nbsp;" className="mb-0">
                            <Button type="primary" long onClick={onSubmitReset} loading={loading}>
                                {t('user.login.resetBtn')}
                            </Button>
                        </Form.Item>
                        <Form.Item label="&nbsp;">
                            <div className="flex items-center justify-between">
                                <Link href="/login">
                                    <LinkBtn>{t('user.register.loginLink')}</LinkBtn>
                                </Link>
                            </div>
                        </Form.Item>
                    </Form>
                )}
            </div>
        </div>
    );
}
