import { forwardRef, useEffect, useRef } from 'react';
import classNames from '@/utils/classnames';

type AutoHeightTextAreaProps = React.DetailedHTMLProps<React.TextareaHTMLAttributes<HTMLTextAreaElement>, HTMLTextAreaElement> & {
    className?: string;
    innerClassName?: string;
};

const AutoHeightTextArea = forwardRef<HTMLTextAreaElement, AutoHeightTextAreaProps>(
    ({ value, className, innerClassName, placeholder, autoFocus, disabled, ...rest }, outRef) => {
        const innerRef = useRef<HTMLTextAreaElement>(null);
        const ref = outRef || innerRef;

        useEffect(() => {
            if (autoFocus && !disabled && value) {
                if (typeof ref !== 'function') {
                    ref.current?.setSelectionRange(`${value}`.length, `${value}`.length);
                    ref.current?.focus();
                }
            }
        }, [autoFocus, disabled, ref]);
        return (
            <div className={className}>
                <div className="relative">
                    <div className={classNames(innerClassName, 'invisible whitespace-pre-wrap break-all')}>
                        {!value ? placeholder : `${value}`.replace(/\n$/, '\n ')}
                    </div>
                    <textarea
                        ref={ref}
                        placeholder={placeholder}
                        className={classNames(
                            innerClassName,
                            'w-full h-full leading-5 disabled:bg-transparent absolute inset-0 outline-none border-none appearance-none resize-none'
                        )}
                        value={value}
                        disabled={disabled}
                        {...rest}
                    />
                </div>
            </div>
        );
    }
);

export default AutoHeightTextArea;
