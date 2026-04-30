const isProd = process.env.NODE_ENV === 'production';
const isDev = process.env.NODE_ENV === 'development';

if (isDev) {
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
}
const rawBasePath = process.env.NEXT_PUBLIC_PATH?.trim();
const normalizedBasePath = rawBasePath && rawBasePath !== '/' ? rawBasePath : undefined;
/** @type {import('next').NextConfig} */
const nextConfig = {
    ...(isDev ? {} : { output: 'export' }),
    distDir: 'dist',
    basePath: normalizedBasePath,
    assetPrefix: normalizedBasePath,
    // 根据环境变量获取对应配置
    // ...envConfigs[process.env.NODE_ENV || 'production'],
    // assetPrefix: isProd ? 'https://fis.test.webank.com/d/cs-agent' : '/d/cs-agent',
    // trailingSlash: true, // make /about becomes /about/index.html and is routable via /about/.
    reactStrictMode: process.env.NODE_ENV === 'production',
    eslint: { ignoreDuringBuilds: true },
    images: { unoptimized: true },
    // async rewrites() {
    //     if (!isDev) return [];

    //     return [
    //         {
    //             source: '/api/:path*',
    //             destination: 'https://120.92.88.223/api/:path*', // 后端开发地址
    //         },
    //     ];
    // },
    webpack: !isDev
        ? (config) => {
              config.module.rules.push({
                  test: /\.svg$/,
                  use: ['@svgr/webpack'],
              });
              // config.module.rules.push({
              //     test: /\.less$/,
              //     use: [
              //         {
              //             loader: 'style-loader',
              //         },
              //         {
              //             loader: 'css-loader',
              //         },
              //         {
              //             loader: 'less-loader',
              //             options: {
              //                 lessOptions: {
              //                     modifyVars: {
              //                         'color-fill-2': '#1DA57A',
              //                     },
              //                     javascriptEnabled: true,
              //                 },
              //             },
              //         },
              //     ],
              // });
              return config;
          }
        : undefined,
    experimental: isDev
        ? {
              turbo: {
                  rules: {
                      '*.svg': {
                          loaders: ['@svgr/webpack'],
                          as: '*.js',
                      },
                  },
              },
          }
        : undefined,
};

export default nextConfig;
