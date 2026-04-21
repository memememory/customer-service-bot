// import { getLocaleOnServer, useTranslation as translate } from '@/i18n/server'
import Container from './Container';

const AppPage = async () => {
    // const locale = getLocaleOnServer()
    // const { t } = await translate(locale, 'common');

    return <Container />;
};

export const metadata = {
    title: 'Agent - ChatBot',
};

export default AppPage;
