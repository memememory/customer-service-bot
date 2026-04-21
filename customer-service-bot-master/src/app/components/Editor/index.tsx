'use client';

import './styles.css';
import Highlight from '@tiptap/extension-highlight';
import Typography from '@tiptap/extension-typography';
import { EditorContent, useEditor } from '@tiptap/react';
import Placeholder from '@tiptap/extension-placeholder';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Table from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import Link from '@tiptap/extension-link';
import { Markdown } from 'tiptap-markdown';
import type { FC } from 'react';
import React, { useEffect, useRef } from 'react';

import Toolbar from './plugins/Toolbar';
import classNames from '@/utils/classnames';

type EditorProps = {
    className?: string;
    content?: string;
    onContentChange?: (content: string) => void;
};

const Editor: FC<EditorProps> = ({ className, content, onContentChange }) => {
    const isUserChange = useRef(false);
    const lastContent = useRef(content);

    const editor = useEditor({
        extensions: [
            Placeholder.configure({
                placeholder: 'Write something …',
            }),
            StarterKit,
            Highlight,
            Typography,
            Image,
            Table.configure({
                resizable: true,
            }),
            TableRow,
            TableCell,
            TableHeader,
            Link.configure({
                HTMLAttributes: {
                    class: 'cursor-pointer text-blue-500 hover:underline',
                },
            }),
            Markdown.configure({
                html: false,
                transformPastedText: true,
                transformCopiedText: true,
                breaks: true,
            }),
            ,
        ],
        immediatelyRender: false,
        content: content,
        onUpdate: ({ editor }) => {
            // 标记这是一个内部更改
            isUserChange.current = true;
            const markdown = editor.storage.markdown.getMarkdown();
            onContentChange?.(markdown);
        },
    });

    // 监听 content 的变化，并更新到编辑器中
    useEffect(() => {
        if (!editor || content === undefined) return;

        // 如果是内部更改触发的 content 更新，忽略它
        if (isUserChange.current) {
            isUserChange.current = false;
            return;
        }

        // 这是一个外部更改（比如 API 响应或图片插入）
        if (content !== lastContent.current) {
            lastContent.current = content;
            editor.commands.setContent(content, false, {
                preserveWhitespace: true,
            });
        }
    }, [content, editor]);

    return (
        <div className={classNames(className, 'editor-container')}>
            {/* <Toolbar editor={editor} /> */}
            <EditorContent editor={editor} className="editor-content" />
        </div>
    );
};

export default Editor;
