'use client';

import { setToken } from '@/common/auth';
import { fetchUmLoginCheck } from '@/services/user';
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Spin } from '@arco-design/web-react';

const Container = () => {
    const searchParams = useSearchParams();
    const router = useRouter()
    useEffect(  ()=>{
        handleLogin() 
        
    },[])
    const handleLogin = async()=>{
        try {
            // 处理um登录
            if (searchParams.get('ticket')) {
                let data = await fetchUmLoginCheck({
                    ticket:searchParams.get('ticket'),
                    service: location.href
                })
                 setToken(data.jwt) 
    
                 if (searchParams.get('originalUrl')) {
                    console.log('======original====', `${searchParams.get('originalUrl')}?jwt=${data.jwt}`);
                    location.href = `${searchParams.get('originalUrl')}?jwt=${data.jwt}` 
                 }else {
                    // 登录成功后，跳转至工作台
                    router.push('/app/list');
                 }
            }else {
                // 登录成功后，跳转至工作台
                router.push('/app/list');
            }
            
        } catch (error) {
            
        }
    }


    return (
        <div className='w-screen h-screen bg-white'>
            <Spin size={40} loading={true} tip="loading...">
                <div className='w-screen h-[300px]'></div>
            </Spin>
        </div>
    );
};

export default Container;
