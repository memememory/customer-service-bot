
import { useI18n } from '@/context/i18n';
import { languages } from '@/i18n/language';

import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react';
import IconTranslate from '@/assets/icons/translate.svg';

const ToggleLanguage = () => {
    const { locale, setLocaleOnClient } = useI18n();

    const supportedLanguages = languages.filter(item => item.supported);

    return (
        <Menu>
            <MenuButton>
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-zinc-150 cursor-pointer">
                    <IconTranslate />
                </div>
            </MenuButton>
            <MenuItems
                transition
                anchor="bottom end"
                className="absolute z-[100] right-0 w-60 mt-2 origin-top-right border-[0.5px] border-gray-100 rounded bg-white shadow-lg"
            >
                {supportedLanguages.map(item => (
                    <MenuItem key={item.value}>
                        <div
                            className="flex items-center w-full h-9 px-3 text-gray-700 text-sm font-normal hover:bg-gray-100 cursor-pointer transition-colors ease-in-out duration-300"
                            onClick={() => setLocaleOnClient(item.value)}
                        >
                            <span className="mr-2">{item.name}</span>
                        </div>
                    </MenuItem>
                ))}
            </MenuItems>
        </Menu>
    )
};

export default ToggleLanguage;
