import https from 'https';
import zlib from 'zlib';
import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = 'https://120.92.88.223';
const agent = new https.Agent({ rejectUnauthorized: false });

async function handler(req: NextRequest) {
    const url = new URL(req.url);
    const path = url.pathname;
    const targetUrl = `${BACKEND_URL}${path}${url.search}`;

    const headers: Record<string, string> = {};
    req.headers.forEach((value, key) => {
        if (!['host', 'connection', 'accept-encoding'].includes(key)) {
            headers[key] = value;
        }
    });
    headers['accept-encoding'] = 'gzip, deflate';

    try {
        const body = req.method !== 'GET' && req.method !== 'HEAD' ? await req.text() : undefined;

        const response = await new Promise<{ status: number; headers: Record<string, string>; body: Buffer }>((resolve, reject) => {
            const parsedUrl = new URL(targetUrl);
            const options = {
                hostname: parsedUrl.hostname,
                port: parsedUrl.port || 443,
                path: parsedUrl.pathname + parsedUrl.search,
                method: req.method,
                headers,
                agent,
            };

            const proxyReq = https.request(options, (proxyRes) => {
                const chunks: Buffer[] = [];
                proxyRes.on('data', (chunk) => chunks.push(chunk));
                proxyRes.on('end', () => {
                    const rawBody = Buffer.concat(chunks);
                    const encoding = proxyRes.headers['content-encoding'];
                    const resHeaders: Record<string, string> = {};
                    Object.entries(proxyRes.headers).forEach(([k, v]) => {
                        if (v) resHeaders[k] = Array.isArray(v) ? v.join(', ') : v;
                    });

                    if (encoding === 'gzip') {
                        zlib.gunzip(rawBody, (err, decoded) => {
                            if (err) { resolve({ status: proxyRes.statusCode || 500, headers: resHeaders, body: rawBody }); }
                            else { delete resHeaders['content-encoding']; resHeaders['content-length'] = String(decoded.length); resolve({ status: proxyRes.statusCode || 500, headers: resHeaders, body: decoded }); }
                        });
                    } else if (encoding === 'deflate') {
                        zlib.inflate(rawBody, (err, decoded) => {
                            if (err) { resolve({ status: proxyRes.statusCode || 500, headers: resHeaders, body: rawBody }); }
                            else { delete resHeaders['content-encoding']; resHeaders['content-length'] = String(decoded.length); resolve({ status: proxyRes.statusCode || 500, headers: resHeaders, body: decoded }); }
                        });
                    } else {
                        resolve({ status: proxyRes.statusCode || 500, headers: resHeaders, body: rawBody });
                    }
                });
            });

            proxyReq.on('error', reject);
            if (body) proxyReq.write(body);
            proxyReq.end();
        });

        const resHeaders = new Headers();
        Object.entries(response.headers).forEach(([k, v]) => {
            if (!['transfer-encoding', 'content-encoding'].includes(k)) { resHeaders.set(k, v); }
        });

        return new NextResponse(response.body, { status: response.status, headers: resHeaders });
    } catch (error: any) {
        return NextResponse.json({ error: 'Proxy error', message: error.message }, { status: 502 });
    }
}

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const PATCH = handler;
export const DELETE = handler;
