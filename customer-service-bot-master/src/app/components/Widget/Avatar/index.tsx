'use client';
import { useState } from 'react';
import classNames from '@/utils/classnames';

type AvatarProps = {
    name: string;
    avatar?: string;
    size?: number;
    className?: string;
};
const Avatar = ({ name, avatar, size = 30, className }: AvatarProps) => {
    const avatarClassName = 'shrink-0 flex items-center rounded-full text-white font-bold bg-primary-600';
    const style = { width: `${size}px`, height: `${size}px`, fontSize: `${size}px`, lineHeight: `${size}px` };
    const [imgError, setImgError] = useState(false);

    const handleError = () => {
        setImgError(true);
    };

    if (avatar && !imgError) {
        return <img className={classNames(avatarClassName, className)} style={style} alt={name} src={avatar} onError={handleError} />;
    }

    return (
        <div className={classNames(avatarClassName, className)} style={style}>
            <div className="text-center scale-[0.4]" style={style}>
                {name[0].toLocaleUpperCase()}
            </div>
        </div>
    );
};

export default Avatar;
