export const LOCAL_USER_TOKEN = 'user_token';

export const fileUploadConfig = {
    fileSizeLimit: 1024 * 1024 * 15, // 15 MB
    batchCountLimit: 5,
};
export const supportTextTypes = ['txt', 'md', 'docx', 'pdf'];
export const supportTableTypes = ['xls', 'xlsx', 'xlsm', 'xlsb', 'csv'];
export const supportFileTypes = [...supportTextTypes, ...supportTableTypes];
export const extensionMap: { [key: string]: string } = {
    md: 'markdown',
    txt: 'txt',
    xlsx: 'xlsx',
    xls: 'xls',
    docx: 'docx',
};

