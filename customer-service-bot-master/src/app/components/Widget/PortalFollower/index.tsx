import React from "react";
import {
    FloatingPortal,
    autoUpdate,
    flip,
    offset,
    shift,
    useDismiss,
    useFloating,
    useFocus,
    useHover,
    useInteractions,
    useMergeRefs,
    useRole,
} from "@floating-ui/react";

import type { OffsetOptions, Placement } from "@floating-ui/react";
import classNames from '@/utils/classnames';
export type PortalFollowerOptions = {
    /*
     * top, bottom, left, right
     * start, end. Default is middle
     * combine: top-start, top-end
     */
    placement?: Placement;
    open?: boolean;
    offset?: number | OffsetOptions;
    onOpenChange?: (open: boolean) => void;
};

export function usePortalFollower({
    placement = "bottom",
    open,
    offset: offsetValue = 0,
    onOpenChange: setControlledOpen,
}: PortalFollowerOptions = {}) {
    const setOpen = setControlledOpen;

    const data = useFloating({
        placement,
        open,
        onOpenChange: setOpen,
        whileElementsMounted: autoUpdate,
        middleware: [
            offset(offsetValue),
            flip({
                crossAxis: placement.includes("-"),
                fallbackAxisSideDirection: "start",
                padding: 5,
            }),
            shift({ padding: 5 }),
        ],
    });

    const context = data.context;

    const hover = useHover(context, {
        move: false,
        enabled: open == null,
    });
    const focus = useFocus(context, {
        enabled: open == null,
    });
    const dismiss = useDismiss(context);
    const role = useRole(context, { role: "tooltip" });

    const interactions = useInteractions([hover, focus, dismiss, role]);

    return React.useMemo(
        () => ({
            open,
            setOpen,
            ...interactions,
            ...data,
        }),
        [open, setOpen, interactions, data]
    );
}

type ContextType = ReturnType<typeof usePortalFollower> | null;

const PortalFollowerContext = React.createContext<ContextType>(null);

export function usePortalFollowerContext() {
    const context = React.useContext(PortalFollowerContext);

    if (context == null)
        throw new Error(
            "PortalFollower components must be wrapped in <PortalFollower />"
        );

    return context;
}

export function PortalFollower({
    children,
    ...options
}: { children: React.ReactNode } & PortalFollowerOptions) {
    // This can accept any props as options, e.g. `placement`,
    // or other positioning options.
    const tooltip = usePortalFollower(options);
    return (
        <PortalFollowerContext.Provider value={tooltip}>
            {children}
        </PortalFollowerContext.Provider>
    );
}

export const PortalFollowerTrigger = React.forwardRef<
    HTMLElement,
    React.HTMLProps<HTMLElement> & { asChild?: boolean }
>(({ children, asChild = false, ...props }, propRef) => {
    const context = usePortalFollowerContext();
    const childrenRef = (children as any).ref;
    const ref = useMergeRefs([context.refs.setReference, propRef, childrenRef]);

    // `asChild` allows the user to pass any element as the anchor
    if (asChild && React.isValidElement(children)) {
        return React.cloneElement(
            children,
            context.getReferenceProps({
                ref,
                ...props,
                ...children.props,
                "data-state": context.open ? "open" : "closed",
            })
        );
    }

    return (
        <div
            ref={ref}
            className={classNames("inline-block", props.className)}
            // The user can style the trigger based on the state
            data-state={context.open ? "open" : "closed"}
            {...context.getReferenceProps(props)}
        >
            {children}
        </div>
    );
});
PortalFollowerTrigger.displayName = "PortalFollowerTrigger";

export const PortalFollowerContent = React.forwardRef<
    HTMLDivElement,
    React.HTMLProps<HTMLDivElement>
>(({ style, ...props }, propRef) => {
    const context = usePortalFollowerContext();
    const ref = useMergeRefs([context.refs.setFloating, propRef]);

    if (!context.open) return null;

    const body = document.body;

    return (
        <FloatingPortal root={body}>
            <div
                ref={ref}
                style={{
                    ...context.floatingStyles,
                    ...style,
                }}
                {...context.getFloatingProps(props)}
            />
        </FloatingPortal>
    );
});

PortalFollowerContent.displayName = "PortalFollowerContent";
