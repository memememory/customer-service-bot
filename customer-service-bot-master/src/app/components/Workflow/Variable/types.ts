
export enum VarType {
    string = 'string',
    number = 'number',
    secret = 'secret',
    boolean = 'boolean',
    object = 'object',
    file = 'file',
    array = 'array',
    arrayString = 'array[string]',
    arrayNumber = 'array[number]',
    arrayObject = 'array[object]',
    arrayFile = 'array[file]',
    any = 'any',
}

export type Var = {
    variable: string
    type: VarType
    children?: Var[] // if type is obj, has the children struct
    isParagraph?: boolean
    isSelect?: boolean
    options?: string[]
    required?: boolean
    des?: string
}

export type ValueSelector = string[] // [nodeId, key | obj key path]