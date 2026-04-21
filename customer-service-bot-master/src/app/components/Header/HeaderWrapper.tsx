'use client';
import { usePathname } from 'next/navigation';
import style from './style.module.css';
// import classNames from '@/utils/classnames';

type HeaderWrapperProps = {
    children: React.ReactNode;
};

const HeaderWrapper = ({ children }: HeaderWrapperProps) => {
    const pathname = usePathname();
    //   const isBordered = ['/apps', '/datasets', '/datasets/create', '/tools'].includes(pathname)

    return (
        // <div className={'sticky flex flex-col border-b basis-auto px-4 py-2.5 h-[60px]'}>
        <div className={style['layout-header']}>{children}</div>
    );
};
export default HeaderWrapper;
