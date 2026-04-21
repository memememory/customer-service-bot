import { POST, GET } from '@/common/request';
import type { UserInfoResponse, CommonListResponse, CommonDataRes } from '@/types/common';
import type { DocumentGroupInfo } from '@/types/datasets';

export const getMailVerifyCode = (email: string) => POST('/mail/verify_code', { email });
export const resgister = ({ password, verifyCode, ...props }) =>
    POST('/user/register', { ...props, verify_code: verifyCode, pwd: password }, { silent: true });
export const changePassword = ({ newPassword, verifyCode, ...props }) =>
    POST('/user/change_password', { ...props, verify_code: verifyCode, new_pwd: newPassword }, { silent: true });
export const forgetPassword = ({ email, verifyCode, newPassword }) =>
    POST('/user/forget_password', { verify_code: verifyCode, email, new_pwd: newPassword }, { silent: true });
export const login = ({ password, ...props }) => POST('/user/login', { ...props, pwd: password }, { silent: true });

// um登录态获取token
export const fetchUmLoginCheck = (params) => POST<{ jwt: string }>('/user/um_login_check', params);

export const fetchUserInfo = () => GET<UserInfoResponse>('/user/info');
// 团队
export const teamList = (params) => GET<CommonListResponse>('/team/list', params);
export const teamCreate = (params) => POST<CommonListResponse>('/team/create', params);
export const teamAddMember = (params) => POST<CommonListResponse>('/team/add_member', params);
export const teamDelMember = (params) => POST<CommonDataRes>('/team/delete_member', params);
export const teamMemberList = (params) => GET<CommonListResponse>('/team/member/list', params);
export const teamMemberStatus = (params) => POST<CommonDataRes>('/team/member/change_status', params);
// 公司
export const groupList = () => GET<CommonListResponse<DocumentGroupInfo>>('/group/list');
export const groupAdminsList = (params) => GET<CommonListResponse>('/group/admins_list', params);
export const groupInfo = (params) => GET<CommonListResponse>('/group/info', params);
export const groupCreate = (params) => POST<CommonListResponse>('/group/create', params);
export const groupAddAdmin = (params) => POST<CommonListResponse>('/group/add_admins', params);
export const groupDelAdmin = (params) => POST<CommonDataRes>('/group/delete_admins', params);

//坐席
export const agentLogin = ({ password, ...props }) => POST('/human_agent/login', { ...props, pwd: password }, { silent: true });
export const agentLogout = () => POST('/human_agent/logout');
export const agentList = (params) => GET<CommonListResponse>('/human_agent/list', params);

export const agentAdd = (params) => POST<CommonListResponse>('/human_agent/add_member', params);
export const agentDel = (params) => POST<CommonListResponse>('/human_agent/delete_member', params);
export const agentChangestatus = (params) => POST<CommonListResponse>('/human_agent/change_status', params);

// 人工坐席
export const agentInfo = () => GET<CommonListResponse>('/human_agent/info');
export const setWorkStatus = (params) => POST<CommonListResponse>('/human_agent/set_work_status', params);
export const humanAgentList = () => GET<CommonListResponse>('/human_agent/user/list');
export const agentUserRoute = (params) => POST<CommonListResponse>('/human_agent/user_route', params);
export const agentChatHistory = (params) => GET<CommonListResponse>('/human_agent/chat_history', params);
export const checkUserStatus = (params) => POST<CommonListResponse>('/human_agent/user_status', params); // 检查用户状态

// 机器人点赞
export const agentFeedbacks = (params) => POST<CommonListResponse>('/message/feedbacks', params);
//人工点赞
export const humanFeedbacks = (params) => POST<CommonListResponse>('/human_agent/message/feedbacks', params);

//模型管理
// export const providerModelList = (params) => GET<CommonListResponse>('/provider_model/list', params);
export const defaultModel = (params) => GET<CommonListResponse>('/provider_model/default_model', params);
export const setDefaultModel = (params) => POST<CommonListResponse>('/provider_model/set_default', params); //默认模型设置
export const providerModelList = (params) => GET<CommonListResponse>('provider_model/model_types', params);
export const providerModelChangeStatus = (params) => POST<CommonListResponse>('provider_model/change_status', params); // 修改状态
export const providerModelAdd = (params) => POST<CommonListResponse>('provider_model/add', params); // 模型新增
export const providerModelUpdate = (params) => POST<CommonListResponse>('provider_model/update', params); // 模型新增

// 供应商
export const providerList = (params) => GET<CommonListResponse>('provider/list', params);
export const providerAdd = (params) => POST<CommonListResponse>('provider/add', params);

//修改权限（只有我和所有团队）
export const botPermission = (params) => POST<CommonListResponse>('bot/permission', params);
