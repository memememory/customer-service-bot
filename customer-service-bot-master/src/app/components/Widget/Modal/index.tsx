import { Dialog, DialogBackdrop, DialogTitle, DialogPanel, Transition, TransitionChild } from '@headlessui/react';
import { Fragment } from 'react';
import { Button } from '@arco-design/web-react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import classNames from '@/utils/classnames';
import './index.css';
// https://headlessui.com/react/dialog

type IModal = {
    className?: string;
    style?: React.CSSProperties;
    wrapClassName?: string;
    alignCenter?: boolean;
    closable?: boolean;
    visible: boolean;
    confirmLoading?: boolean;
    title?: React.ReactNode;
    description?: React.ReactNode;
    children?: React.ReactNode;
    footer?: React.ReactNode;
    overflowVisible?: boolean;
    onCancel?: () => void;
    onConfirm?: () => void;
    cancelText?: string;
    okText?: string;
};

export default function Modal({
    className,
    style = {},
    wrapClassName,
    alignCenter = true,
    closable = true,
    visible,
    confirmLoading,
    title,
    description,
    children,
    footer,
    overflowVisible = false,
    onCancel = () => {},
    onConfirm = () => {},
    cancelText,
    okText,
}: IModal) {
    const renderFooter = () => {
        if (!footer && footer !== null)
            return (
                <div className="modal-dialog-footer">
                    <Button className="h-8 w-16 rounded-lg" key="cancel" onClick={onCancel}>
                        {cancelText || 'cancel'}
                    </Button>
                    <Button className="h-8 w-16 rounded-lg" key="submit" type="primary" loading={confirmLoading} onClick={onConfirm}>
                        {okText || 'confirm'}
                    </Button>
                </div>
            );
        return footer;
    };

    const modalStyle = {
        ...style,
        ...(alignCenter === false ? { top: 150 } : {}),
    };

    return (
        <Transition as={Fragment} show={visible} appear>
            <Dialog as="div" className={classNames('modal-dialog', wrapClassName)} onClose={onCancel}>
                <TransitionChild
                    as={Fragment}
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <DialogBackdrop className="fixed inset-0 bg-black bg-opacity-30" transition={true} />
                </TransitionChild>
                <div
                    className="fixed inset-0 overflow-y-auto"
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                    }}
                >
                    <div className={classNames('flex min-h-full justify-center text-center', alignCenter ? 'items-center' : 'items-start')}>
                        <TransitionChild
                            as={Fragment}
                            enter="ease-out duration-300"
                            enterFrom="opacity-0 scale-90"
                            enterTo="opacity-100 scale-100"
                            leave="ease-in duration-200"
                            leaveFrom="opacity-100 scale-100"
                            leaveTo="opacity-0 scale-90"
                        >
                            <DialogPanel
                                className={classNames(
                                    'modal-dialog-panel',
                                    'w-[480px]',
                                    overflowVisible ? 'overflow-visible' : 'overflow-hidden',
                                    className
                                )}
                                style={modalStyle}
                                transition={true}
                            >
                                {title && (
                                    <DialogTitle as="h3" className="text-base font-semibold leading-6 text-neutral-850">
                                        {title}
                                    </DialogTitle>
                                )}
                                {description && <div className="mt-1 text-xs text-gray-550 leading-5">{description}</div>}
                                {closable && (
                                    <div className="absolute z-10 top-6 right-6 w-7 h-7 rounded-md flex items-center justify-center hover:cursor-pointer hover:bg-gray-100 transition-all ease-in-out duration-200">
                                        <XMarkIcon
                                            className="w-4 h-4 text-[#4E5969]"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onCancel();
                                            }}
                                        />
                                    </div>
                                )}
                                {children}
                                {renderFooter()}
                            </DialogPanel>
                        </TransitionChild>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
}
