import { AxiosHeaders } from 'axios';
import { getUrlParam } from '@/utils';
import { LOCAL_USER_TOKEN } from '@/common/constants';
import { CONVERSATION_ID_INFO } from '@/app/components/Chat/constants';
import { verifyAccessToken } from '@/services/share';
export const clearToken = () => {
    try {
        localStorage.removeItem(LOCAL_USER_TOKEN);
        return true;
    } catch (err) {
        console.error('[clearToken] - error:', err);
    }
};

export const setToken = (token: string) => {
    if (typeof window === 'undefined') return '';
    localStorage.setItem(LOCAL_USER_TOKEN, token);
};
export const getToken = () => {
    if (typeof window === 'undefined') return '';
    return localStorage.getItem(LOCAL_USER_TOKEN) || '';
};

export const createCommonHeaders = () => {
    const headers = new AxiosHeaders();
    headers.set('jwt', getToken());
    const accessToken = getUrlParam('accessToken');

    if (accessToken) {
        headers.set('Authorization', `${accessToken}`);
    }
    return headers;
};

export const checkOrSetAuthToken = async (appId?: string) => {
    const token = getToken();
    try {
        if (!token) {
            const res = await verifyAccessToken(appId);
            if (res.verify_info.pass && res.verify_info.public_jwt) {
                setToken(res.verify_info.public_jwt);
            }
            return res.verify_info.pass;
        }
        return true;
    } catch (err) {
        console.error('[checkOrSetAuthToken] - error:', err);
        return false;
    }
    // const sharedToken = globalThis.location.pathname.split('/').slice(-1)[0];
    // const accessToken = localStorage.getItem('token') || JSON.stringify({ [sharedToken]: '' });
    // let accessTokenJson = { [sharedToken]: '' };
    // try {
    //     accessTokenJson = JSON.parse(accessToken);
    // } catch (e) {}
    // if (!accessTokenJson[sharedToken]) {
    //     const res = await verifyAccessToken(sharedToken);
    //     accessTokenJson[sharedToken] = res.verify_info.public_jwt;
    //     localStorage.setItem('token', JSON.stringify(accessTokenJson));
    // }
};

export const removeAccessToken = () => {
    const sharedToken = globalThis.location.pathname.split('/').slice(-1)[0];

    const accessToken = localStorage.getItem('token') || JSON.stringify({ [sharedToken]: '' });
    let accessTokenJson = { [sharedToken]: '' };
    try {
        accessTokenJson = JSON.parse(accessToken);
    } catch (e) {}

    localStorage.removeItem(CONVERSATION_ID_INFO);

    delete accessTokenJson[sharedToken];
    localStorage.setItem('token', JSON.stringify(accessTokenJson));
};
