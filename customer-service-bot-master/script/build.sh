#!/bin/bash

# 创建输出目录
mkdir -p output

# 构建开发环境
echo "开始构建开发环境..."
pnpm build:dev
cd dist
zip -r ../output/chatbot-dev.zip ./*
cd ..
echo "开发环境构建完成"

# 构建测试环境
echo "开始构建测试环境..."
pnpm build:test
cd dist
zip -r ../output/chatbot.zip ./*
cd ..
echo "测试环境构建完成"

# 构建 POC 环境
echo "开始构建 POC 环境..."
pnpm build:poc
cd dist
zip -r ../output/chatbot-poc.zip ./*
cd ..
echo "POC 环境构建完成"

# 构建生产环境
echo "开始构建生产环境..."
pnpm build:ds
cd dist
zip -r ../output/chatbot-ds.zip ./*
cd ..
echo "生产环境构建完成"

echo "所有环境构建完成！"
echo "构建产物已保存在 output 目录："
ls -l output/