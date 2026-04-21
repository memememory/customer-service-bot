import React, { useMemo } from 'react';
import { useAppContext } from '@/context/AppContext';
import authentication, { AuthParams } from '@/utils/authentication';

type AccessControlProps = AuthParams & {
    backup?: React.ReactNode;
};

const AccessControl = (props: React.PropsWithChildren<AccessControlProps>) => {
    const { backup, requiredPermissions, oneOfPerm } = props;
    const { userInfo } = useAppContext();

    const hasPermission = useMemo(() => {
        return authentication({ requiredPermissions, oneOfPerm }, userInfo.permissions);
    }, [oneOfPerm, requiredPermissions, userInfo.permissions]);

    if (hasPermission) {
        return <>{convertReactElement(props.children)}</>;
    }
    if (backup) {
        return <>{convertReactElement(backup)}</>;
    }
    return null;
};

function convertReactElement(node: React.ReactNode): React.ReactElement {
    if (!React.isValidElement(node)) {
        return <>{node}</>;
    }
    return node;
}

export default AccessControl;
