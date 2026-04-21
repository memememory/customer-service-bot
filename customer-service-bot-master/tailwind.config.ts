import type { Config } from 'tailwindcss';

import tailwindThemeVarDefine from './src/themes/theme-var-define';
import { error } from 'console';

const config: Config = {
    content: ['./src/pages/**/*.{js,ts,jsx,tsx,mdx}', './src/components/**/*.{js,ts,jsx,tsx,mdx}', './src/app/**/*.{js,ts,jsx,tsx,mdx}'],
    theme: {
        extend: {
            colors: {
                primary: {
                    50: '#ECF3FF',
                    100: '#DCEBFF',
                    // 75: '#E5F0FF',
                    500: '#307AF3',
                    600: '#0E5BFF',
                },
                slate: {
                    400: '#93A3BC',
                    850: '#1D2129',
                },
                gray: {
                    50: '#F9FAFB',
                    75: '#F7F8FA',
                    150: '#F0F1F3',
                    175: '#EAECF0',
                    200: '#E5E6EB',
                    550: '#4E5969',
                    850: '#1D2129',
                },
                zinc: {
                    150: '#F2F3F5',
                },
                neutral: {
                    50: '#FBFBFB',
                    350: '#CCCCCC',
                    850: '#252525',
                },
                orange: {
                    100: '#FDE6D4',
                    400: '#EF971C',
                },
                red: {
                    50: '#FFE6E4',
                    500: '#D54941',
                },
                emerald: {
                    50: '#ECFBF6',
                    500: '#38B58D',
                },
                sky: {
                    50: '#F0F5FF',
                    75: '#F2F3FF',
                    150: '#EAF1FF',
                },
                error: 'var(--color-error)',
                ...tailwindThemeVarDefine,
            },
            boxShadow: {
                xs: '0px 1px 2px 0px rgba(16, 24, 40, 0.05)',
                sm: '0px 1px 2px 0px rgba(16, 24, 40, 0.06), 0px 1px 3px 0px rgba(16, 24, 40, 0.10)',
                md: '0px 2px 4px -2px rgba(16, 24, 40, 0.06), 0px 4px 8px -2px rgba(16, 24, 40, 0.10)',
                lg: '0px 4px 6px -2px rgba(16, 24, 40, 0.03), 0px 12px 16px -4px rgba(16, 24, 40, 0.08)',
                xl: '0px 8px 8px -4px rgba(16, 24, 40, 0.03), 0px 20px 24px -4px rgba(16, 24, 40, 0.08)',
                '2xl': '0px 24px 48px -12px rgba(16, 24, 40, 0.18)',
                '3xl': '0px 32px 64px -12px rgba(16, 24, 40, 0.14)',
            },
            opacity: {
                2: '0.02',
                8: '0.08',
            },
        },
    },
    plugins: [],
};
export default config;
