import { useTranslation } from 'react-i18next';
import { Result, Button } from '@arco-design/web-react';
import { useRouter } from 'next/navigation';

export default function RegisterSuccess() {
    const { t } = useTranslation();
    const router = useRouter();
    const redirectToPage = () => {
        router.replace('/datasets');
    };
    return (
        <Result
            status="success"
            title={t('user.register.successTitle')}
            subTitle={t('user.register.successSubTitle')}
            extra={[
                <Button type="primary" key="console" onClick={redirectToPage}>
                    {t('user.register.successBtn')}
                </Button>,
            ]}
        />
    );
}
