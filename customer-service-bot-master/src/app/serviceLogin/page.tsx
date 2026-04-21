import LoginForm from './LoginForm';
import style from './style/index.module.css';

const RenderLogin = () => {
    return (
        <div className={style['login-container']}>
            <LoginForm />
        </div>
    );
};

export default RenderLogin;
