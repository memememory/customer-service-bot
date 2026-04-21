#!/bin/bash

# 服务器信息
TARGET_IP="172.16.153.79"
APP_USER="app"
DEPLOY_PATH="/data/appsystems/d"

# 本地压缩包路径
LOCAL_PATH="output"

# 部署函数
deploy_zip() {
    local zip_file=$1
    local folder_name="${zip_file%.*}"
    local local_file="$LOCAL_PATH/$zip_file"
    
    echo "开始部署 $zip_file..."
    
    expect << EOF
    # 设置超时时间
    set timeout 30
    
    # 连接目标服务器
    spawn ssh $TARGET_IP
    expect "*\$"
    
    # 切换到 app 用户
    send "sudo su - $APP_USER\r"
    expect "*\$"
    
    # 进入部署目录
    send "cd $DEPLOY_PATH\r"
    expect "*\$"
    
    # 使用 rz 上传文件（会自动覆盖）
    send "rz -y\r"
    expect "*ZMODEM*"
    spawn sz "$local_file"
    expect eof
    
    # 解压文件（先删除旧目录，再解压）
    send "rm -rf $folder_name\r"
    expect "*\$"
    send "unzip -o $zip_file\r"
    expect "*\$"
    send "rm -f $zip_file\r"
    expect "*\$"
    
    # 退出会话
    send "exit\r"
    expect "*\$"
    send "exit\r"
    expect eof
EOF

    echo "$zip_file 部署完成"
}

# 检查必要的命令
if ! command -v expect &> /dev/null; then
    echo "错误：需要安装 expect 命令"
    exit 1
fi

# 检查输出目录是否存在
if [ ! -d "$LOCAL_PATH" ]; then
    echo "错误：$LOCAL_PATH 目录不存在！"
    exit 1
fi

# 部署所有环境
deploy_zip "chatbot.zip"
# deploy_zip "chatbot-poc.zip"
# deploy_zip "chatbot-ds.zip"

echo "所有环境部署完成！"