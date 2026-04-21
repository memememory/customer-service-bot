import { Var, VarType } from './types';

export const FILE_STRUCT: Var[] = [
    {
        variable: 'name',
        type: VarType.string,
    },
    {
        variable: 'size',
        type: VarType.number,
    },
    {
        variable: 'type',
        type: VarType.string,
    },
    {
        variable: 'extension',
        type: VarType.string,
    },
    {
        variable: 'mime_type',
        type: VarType.string,
    },
    {
        variable: 'transfer_method',
        type: VarType.string,
    },
    {
        variable: 'url',
        type: VarType.string,
    },
]