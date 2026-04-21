import { useState, useEffect } from 'react';
import { Form, Input } from '@arco-design/web-react';
import { useTranslation } from 'react-i18next';
import { IconUserGroup, IconPlus } from '@arco-design/web-react/icon';
import ModalBox from '@/app/components/Widget/Modal';
import Avatar from '@/app/components/Widget/Avatar';
import { useAppContext } from '@/context/AppContext';
import { Menu, MenuItem, SubMenu } from '@/app/components/Widget/Menu';
import LanguagePage from './LanguagePage';
import { teamCreate } from '@/services/user';
import { teamList, groupList } from '@/services/user';

type IAccountSettingProps = {
    onCancel?: () => void;
    activeTab?: string;
};

export default function AccountSetting({ activeTab, onCancel }: IAccountSettingProps) {
    const { t } = useTranslation();
    const { userInfo } = useAppContext();
    const [selectedKeys, setSelectedKeys] = useState('language');
    const [teamName, setTeamName] = useState('');
    const [menuList, setMenuList] = useState([]);
    const [add, setAdd] = useState('');

    const changeSelect = (item: string) => {
        setSelectedKeys(item);
    };

    function getGroupList() {
        groupList().then((res) => {
            setMenuList(res.list);
        });
    }
    function getTeamList(offset: number, limit: number) {
        teamList({
            group_id: localStorage.getItem('group_id'),
            offset,
            limit,
        }).then((res) => {
            setMenuList(res.list);
        });
    }
    function addGroupSuccess() {
        setAdd('');
        getGroupList();
    }
    function addTeamSuccess() {
        setAdd('');
        getTeamList(0, 10);
    }
    // useEffect(() => {
    //     if (userInfo.is_super_admin) {
    //         getGroupList();
    //     } else {
    //         getTeamList(0, 10);
    //     }
    // }, []);
    return (
        <ModalBox
            visible={true}
            alignCenter={false}
            className="w-[600px] lg:w-[600px] xl:w-[800px] 2xl:w-[1024px] h-[600px] !p-0"
            onCancel={onCancel}
            footer={null}
        >
            <div className="flex h-full">
                {/* 左侧菜单 */}
                <div className="w-[240px] h-full p-6 bg-neutral-50 relative text-sm">
                    <Menu defaultOpenKeys={['1']} defaultSelectedKeys={[selectedKeys]} className="bg-neutral-50 " onClickMenuItem={changeSelect}>
                        {/* <MenuItem key="user">
                            <div className="flex items-center">
                                <Avatar name={userInfo?.name || '-'} size={24} />
                                <span className="ml-2">{userInfo?.name}</span>
                            </div>
                        </MenuItem> */}
                        <MenuItem key="language" onClick={() => setSelectedKeys('language')}>
                            {t('common.settings.language')}
                        </MenuItem>
                        {/* <SubMenu
                            key="1"
                            title={
                                <div className="flex items-center pl-1">
                                    <IconUserGroup className="mr-2 w-6 h-6" /> {userInfo.is_super_admin ? '企业' : t('accountSettings.content.team')}
                                </div>
                            }
                        >
                            {userInfo.is_super_admin
                                ? menuList.map((item, index) => (
                                      <MenuItem
                                          key={item.id}
                                          style={{ lineHeight: '24px', paddingLeft: '52px' }}
                                          onClick={() => setTeamName(item.name)}
                                      >
                                          {item.name}
                                      </MenuItem>
                                  ))
                                : menuList.map((item, index) => (
                                      <MenuItem
                                          key={item.team_id}
                                          style={{ lineHeight: '24px', paddingLeft: '52px' }}
                                          onClick={() => setTeamName(item.name)}
                                      >
                                          {item.name}
                                      </MenuItem>
                                  ))}
                        </SubMenu> */}
                    </Menu>
                </div>
                {/* 右侧内容区 */}
                {/* {selectedKeys === 'user' && <UserDetail />} */}
                {selectedKeys === 'language' && <LanguagePage />}
            </div>
        </ModalBox>
    );
}
