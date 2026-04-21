import { useTranslation } from 'react-i18next';
import { Result, Button } from '@arco-design/web-react';
import { useRouter } from 'next/navigation';

export default function RegisterSuccess() {
    const { t } = useTranslation();
    const router = useRouter();
    const redirectToLogin = () => {
        router.replace('/login');
    };
    return (
        <Result
            status="success"
            title={t('user.login.resetSuccessTitle')}
            subTitle={t('user.login.resetSuccessSubTitle')}
            extra={[
                <Button type="primary" key="console" onClick={redirectToLogin}>
                    {t('user.login.resetSuccessBtn')}
                </Button>,
            ]}
        />
    );
}
