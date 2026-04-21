import { useTranslation } from 'react-i18next';
import { Form, Button, Typography, VerificationCode } from '@arco-design/web-react';

export default function VerifyCode() {
    const { t } = useTranslation();
    return (
        <div className="w-[400px]">
            <Typography.Title className="text-center" heading={5}>
                Verification Code
            </Typography.Title>
            <Form wrapperCol={{ span: 24 }}>
                <Form.Item
                    field="code"
                    rules={[
                        {
                            validator: (v, cb) => {
                                return v !== '123456' ? cb('must be 123456') : cb();
                            },
                        },
                    ]}
                    validateTrigger={['onFinish']}
                >
                    <VerificationCode size="large" validate={({ inputValue }) => /d/.test(inputValue)} />
                </Form.Item>
                <Button type="primary" size="large" htmlType="submit" style={{ marginTop: 20 }}>
                    Submit
                </Button>
            </Form>
        </div>
    );
}
