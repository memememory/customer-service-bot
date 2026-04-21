// aesCrypto.ts
// 使用 Web Crypto API 实现AES-128 CBC加密解密功能
// import crypto from 'crypto-js';
// const crypto = require('crypto');
const crypto = require('crypto');

function generateDynamicKey(salt = '') {
    // 获取当前时间，格式化为 YYYYMMDDHH
    const now = new Date();
    const curDate =
        now.getFullYear().toString() +
        String(now.getMonth() + 1).padStart(2, '0') +
        String(now.getDate()).padStart(2, '0') +
        String(now.getHours()).padStart(2, '0');

    const data = curDate + salt;
    // 使用SHA256生成哈希，并取前16字节
    const hash = crypto.createHash('sha256').update(data).digest();
    return hash.slice(0, 16);
}

function encryptAES128(text, key) {
    try {
        // 确保密钥长度为16字节
        key = Buffer.concat([key], 16);

        // 生成12字节的nonce（与Python保持一致）
        const nonce = crypto.randomBytes(12);

        // 创建加密器，使用GCM模式
        const cipher = crypto.createCipheriv('aes-128-gcm', key, nonce);

        // 加密数据
        const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);

        // 获取认证标签（tag）
        const tag = cipher.getAuthTag();

        // 组合nonce + 密文 + tag，并进行base64编码
        const combined = Buffer.concat([nonce, encrypted, tag]);
        return combined.toString('base64');
    } catch (e) {
        throw new Error(`加密失败: ${e.message}`);
    }
}

function decryptAES128(encryptedText, key) {
    try {
        // 确保密钥长度为16字节
        key = Buffer.concat([key], 16);

        // base64解码
        const encryptedData = Buffer.from(encryptedText, 'base64');

        // 提取nonce（前12字节）、密文和tag
        const nonce = encryptedData.slice(0, 12);
        const ciphertext = encryptedData.slice(12, -16);
        const tag = encryptedData.slice(-16);

        // 创建解密器
        const decipher = crypto.createDecipheriv('aes-128-gcm', key, nonce);
        decipher.setAuthTag(tag);

        // 解密数据
        const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);

        return decrypted.toString('utf8');
    } catch (e) {
        throw new Error(`解密失败: ${e.message}`);
    }
}

// 测试代码
function main() {
    const text = 'test@example.com';
    const key = generateDynamicKey('');

    console.log('原文:', text);

    const encrypted = encryptAES128(text, key);
    console.log('加密结果:', encrypted);

    const decrypted = decryptAES128(encrypted, key);
    // const decrypted = decryptAES128("qJn5cyTDwxLTnI+o2A9f5Onfxclptc+Bazo926bqeEzy+d0Zb3+jrOscRAmu34o=", key);
    console.log('解密结果:', decrypted);
    console.log('解密长度: ', decrypted.length);
    console.log('原文长度: ', text.length);

    // 测试特定密文解密
    // const specificEncrypted = "zF5inMskA8uQbRKcmPsUafb2gnukjPOLKJudYSdBz9KhV+Cul0zWmV3xG96Inxvg67Jofc4ibD29JGXpo0xquw==";
    // const specificDecrypted = decryptAES128(specificEncrypted, key);
    // console.log("特定密文解密结果:", specificDecrypted);
}

// 如果作为模块使用，导出相关函数
// module.exports = {
//     generateDynamicKey,
//     encryptAES128,
//     decryptAES128
// };

// 如果直接运行脚本，执行测试
// if (require.main === module) {
//     main();
// }

export { generateDynamicKey, encryptAES128, decryptAES128 };
