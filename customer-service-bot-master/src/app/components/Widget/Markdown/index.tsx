import type { RefObject } from 'react';
import { Component, memo, useEffect, useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
// import type { CodeComponent } from 'react-markdown/lib/ast-to-react';
import ReactEcharts from 'echarts-for-react';
import RemarkMath from 'remark-math';
import RemarkBreaks from 'remark-breaks';
import RehypeRaw from 'rehype-raw';
import RehypeKatex from 'rehype-katex';
// import 'katex/dist/katex.min.css';
import RemarkGfm from 'remark-gfm';
import rehypeExternalLinks from 'rehype-external-links';

import SyntaxHighlighter from 'react-syntax-highlighter';
import { atelierHeathLight } from 'react-syntax-highlighter/dist/esm/styles/hljs';
import { dark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import Flowchart from '@/app/components/Widget/Mermaid';
import SVGRenderer from '@/app/components/Widget/SvgGallery';
import CopyBtn from '@/app/components/Widget/CopyBtn';
import SVGBtn from '@/app/components/Widget/SvgBtn';
import ImageGallery from '@/app/components/Widget/ImageGallery';

import { useChatContext } from '@/app/components/Chat/ChatBox/ChatContext';
import classNames from '@/utils/classnames';
import ErrorBoundary from './ErrorBoundary';

// Available language https://github.com/react-syntax-highlighter/react-syntax-highlighter/blob/master/AVAILABLE_LANGUAGES_HLJS.MD
const capitalizationLanguageNameMap: Record<string, string> = {
    sql: 'SQL',
    javascript: 'JavaScript',
    java: 'Java',
    typescript: 'TypeScript',
    vbscript: 'VBScript',
    css: 'CSS',
    html: 'HTML',
    xml: 'XML',
    php: 'PHP',
    python: 'Python',
    yaml: 'Yaml',
    mermaid: 'Mermaid',
    markdown: 'MarkDown',
    makefile: 'MakeFile',
    echarts: 'ECharts',
    shell: 'Shell',
    powershell: 'PowerShell',
    json: 'JSON',
    latex: 'Latex',
    svg: 'SVG',
};

const getCorrectCapitalizationLanguageName = (language: string) => {
    if (!language) return 'Plain';

    if (language in capitalizationLanguageNameMap) return capitalizationLanguageNameMap[language];

    return language.charAt(0).toUpperCase() + language.substring(1);
};
const preprocessLaTeX = (content: string) => {
    if (typeof content !== 'string') return content;
    return content
        .replace(/\\\[(.*?)\\\]/g, (_, equation) => `$$${equation}$$`)
        .replace(/\\\((.*?)\\\)/g, (_, equation) => `$$${equation}$$`)
        .replace(/(^|[^\\])\$(.+?)\$/g, (_, prefix, equation) => `${prefix}$${equation}$`);
};

const CodeBlock = ({ inline, children, className, node, ...props }) => {
    const [isSVG, setIsSVG] = useState(true);

    const match = /language-(\w+)/.exec(className || '');
    const language = match?.[1];
    const languageShowName = getCorrectCapitalizationLanguageName(language || '');

    const chartData = useMemo(() => {
        if (language === 'echarts') {
            try {
                return JSON.parse(String(children).replace(/\n$/, ''));
            } catch (error) {}
        }
        return JSON.parse('{"title":{"text":"ECharts error - Wrong JSON format."}}');
    }, [language, children]);

    const renderCodeContent = useMemo(() => {
        const content = String(children).replace(/\n$/, '');
        if (language === 'mermaid' && isSVG) {
            return <Flowchart PrimitiveCode={content} />;
        }
        if (language === 'echarts') {
            return (
                <div style={{ minHeight: '350px', minWidth: '700px' }}>
                    <ErrorBoundary>
                        <ReactEcharts option={chartData} />
                    </ErrorBoundary>
                </div>
            );
        }
        if (language === 'svg' && isSVG) {
            return (
                <ErrorBoundary>
                    <SVGRenderer content={content} />
                </ErrorBoundary>
            );
        }
        return (
            <SyntaxHighlighter
                {...props}
                style={atelierHeathLight}
                customStyle={{
                    paddingLeft: 12,
                    backgroundColor: '#fff',
                }}
                language={match?.[1]}
                showLineNumbers
                PreTag="div"
            >
                {content}
            </SyntaxHighlighter>
        );
    }, [language, match, props, children, chartData, isSVG]);

    if (inline || !match) {
        return (
            <code {...props} className={className}>
                {children}
            </code>
        );
    }

    return (
        <div>
            <div
                className="flex justify-between h-8 items-center p-1 pl-3 border-b"
                style={{
                    borderColor: 'rgba(0, 0, 0, 0.05)',
                }}
            >
                <div className="text-[13px] text-gray-500 font-normal">{languageShowName}</div>
                <div style={{ display: 'flex' }}>
                    {['mermaid', 'svg'].includes(language!) && <SVGBtn isSVG={isSVG} setIsSVG={setIsSVG} />}
                    <CopyBtn className="mr-1" value={String(children).replace(/\n$/, '')} isPlain />
                </div>
            </div>
            {renderCodeContent}
        </div>
    );
};
CodeBlock.displayName = 'CodeBlock';

const ParagraphRender = (paragraph: any) => {
    const { node }: any = paragraph;
    const children_node = node.children;
    if (children_node && children_node[0] && 'tagName' in children_node[0] && children_node[0].tagName === 'img') {
        return (
            <>
                <ImageGallery srcs={[children_node[0].properties.src]} />
                <p>{paragraph.children.slice?.(1)}</p>
            </>
        );
    }
    return <p>{paragraph.children}</p>;
};

const ImgRender = ({ src }: any) => {
    return <ImageGallery srcs={[src]} />;
};

const LinkRender = ({ node, ...props }: any) => {
    if (node.properties?.href && node.properties.href?.toString().startsWith('abbr')) {
        const { onSend } = useChatContext();
        const hidden_text = decodeURIComponent(node.properties.href.toString().split('abbr:')[1]);

        return (
            <abbr
                className="underline decoration-dashed !decoration-primary-700 cursor-pointer"
                onClick={() => onSend?.(hidden_text)}
                title={node.children[0]?.value}
            >
                {node.children[0]?.value}
            </abbr>
        );
    } else {
        return (
            <a {...props} target="_blank" className="underline decoration-dashed !decoration-primary-700 cursor-pointer">
                {node.children[0] ? node.children[0]?.value : 'Download'}
            </a>
        );
    }
};

export default function Markdown(props: { content: string; className?: string }) {
    const latexContent = preprocessLaTeX(props.content);
    return (
        <div className={classNames(props.className, 'markdown-body')}>
            <ReactMarkdown
                remarkPlugins={[RemarkMath, RemarkBreaks, RemarkGfm]}
                rehypePlugins={[
                    RehypeKatex,
                    RehypeRaw as any,
                    [rehypeExternalLinks, { target: '_blank' }],
                    // The Rehype plug-in is used to remove the ref attribute of an element
                    () => {
                        return (tree) => {
                            const iterate = (node: any) => {
                                if (
                                    node.type === 'element' &&
                                    !node.properties?.src &&
                                    node.properties?.ref &&
                                    node.properties.ref.startsWith('{') &&
                                    node.properties.ref.endsWith('}')
                                )
                                    delete node.properties.ref;

                                if (node.children) node.children.forEach(iterate);
                            };
                            tree.children.forEach(iterate);
                        };
                    },
                ]}
                disallowedElements={['script', 'iframe', 'head', 'html', 'meta', 'link', 'style', 'body']}
                components={{
                    code: CodeBlock,
                    img: ImgRender,
                    // video: VideoBlock,
                    // audio: AudioBlock,
                    a: LinkRender,
                    p: ParagraphRender,
                }}
            >
                {latexContent}
            </ReactMarkdown>
        </div>
    );
}
