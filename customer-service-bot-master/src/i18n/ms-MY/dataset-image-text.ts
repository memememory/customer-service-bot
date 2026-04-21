const translation = {
    list: {
        title: '文档',
        desc: '知识库的所有文件都在这里显示，整个知识库都可以链接到 Dify 引用或通过 Chat 插件进行索引。',
        addFile: '添加文件',
        addPages: '添加页面',
        addUrl: '添加 URL',
        table: {
            header: {
                index: '序号',
                fileName: '文件名',
                words: '字符数',
                hitCount: '召回次数',
                uploadTime: '上传时间',
                status: '状态',
                action: '操作',
            },
            rename: '重命名',
            name: '名称',
        },
        action: {
            uploadFile: '上传新文件',
            settings: '分段设置',
            addButton: '添加分段',
            add: '添加新分段',
            batchAdd: '批量添加',
            archive: '归档',
            unarchive: '撤销归档',
            delete: '删除',
            enableWarning: '归档的文件无法启用',
            sync: '同步',
        },
        index: {
            enable: '启用中',
            disable: '禁用中',
            all: '全部',
            enableTip: '该文件可以被索引',
            disableTip: '该文件无法被索引',
        },
        status: {
            queuing: '排队中',
            indexing: '索引中',
            paused: '已暂停',
            error: '错误',
            unknown: '未知',
            available: '可用',
            enabled: '已启用',
            disabled: '已禁用',
            archived: '已归档',
        },
        empty: {
            title: '还没有文档',
            upload: {
                tip: '您可以上传文件，从网站同步，或者从网络应用程序（如概念、GitHub 等）同步。',
            },
            sync: {
                tip: 'Dify 会定期从您的 Notion 中下载文件并完成处理。',
            },
        },
        delete: {
            title: '确定删除吗？',
            content: '删除后无法恢复，请谨慎操作。',
        },
        batchModal: {
            title: '批量添加分段',
            csvUploadTitle: '将您的 CSV 文件拖放到此处，或',
            browse: '选择文件',
            tip: 'CSV 文件必须符合以下结构：',
            question: '问题',
            answer: '回答',
            contentTitle: '分段内容',
            content: '内容',
            template: '下载模板',
            cancel: '取消',
            run: '导入',
            runError: '批量导入失败',
            processing: '批量处理中',
            completed: '导入完成',
            error: '导入出错',
            ok: '确定',
        },
    },
    detail: {
        preview: {
            source: {
                this: 'Ity antontan-taratasy ity',
                all: 'Ny zava-drehetra',
            },
            image: {
                insert: "Hiverina any amin'ny document",
            },
        },
    },
};

export default translation;
