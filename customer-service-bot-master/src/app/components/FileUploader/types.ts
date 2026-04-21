import { TransferMethod } from '@/types/app';


export type FileEntity = {
    id: string
    name: string
    size: number
    type: string
    progress: number
    transferMethod: TransferMethod
    supportFileType: string
    originalFile?: File
    uploadedId?: string
    base64Url?: string
    url?: string
    isRemote?: boolean
}