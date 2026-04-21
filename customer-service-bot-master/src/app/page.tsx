'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getToken } from '@/common/auth';
import Loading from '@/app/components/Widget/Loading';

export default function Home() {
    const router = useRouter();

    useEffect(() => {
        // 检查是否有登录 token
        const token = getToken();
        if (token) {
            // 有 token，跳转到工作台
            router.replace('/app/list');
        } else {
            // 没有 token，跳转到登录页
            router.replace('/login');
        }
    }, [router]);

    return (
        <div className="flex justify-center items-center h-screen">
            <Loading />
        </div>
    );
}
