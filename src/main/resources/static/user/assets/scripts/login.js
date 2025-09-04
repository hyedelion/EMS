const $loginForm = document.getElementById('loginForm');
const idRegex = new RegExp('^[A-Za-z0-9]{6,20}$');
const passwordRegex = new RegExp('^(?=.*[A-Za-z])(?=.*\\d)[A-Za-z\\d!@#$%^&*()]{8,20}$');

$loginForm.onsubmit = (e) => {
    e.preventDefault();

    if ($loginForm['id'].value === '') {
        dialog.showSimpleOk('로그인', '아이디를 입력해주세요.', () => {
            $loginForm['id'].focusAndSelect();
        });
        return;
    }
    if (!idRegex.test($loginForm['id'].value)) {
        dialog.showSimpleOk('로그인', '올바른 아이디를 입력해주세요.', () => {
            $loginForm['id'].focusAndSelect();
        });
        return;
    }

    if ($loginForm['password'].value === '') {
        dialog.showSimpleOk('로그인', '비밀번호를 입력해주세요.', () => {
            $loginForm['password'].focusAndSelect();
        });
        return;
    }
    if (!passwordRegex.test($loginForm['password'].value)) {
        dialog.showSimpleOk('로그인', '올바른 비밀번호를 입력해주세요.', () => {
            $loginForm['password'].focusAndSelect();
        });
        return;
    }


    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append('id', $loginForm['id'].value);
    formData.append('password', $loginForm['password'].value);
    xhr.onreadystatechange = () => {
        if (xhr.readyState !== XMLHttpRequest.DONE) {
            return;
        }
        if (xhr.status < 200 || xhr.status >= 300) {
            dialog.showSimpleOk('로그인', `[${xhr.status}] 로그인 도중 오류가 발생하였습니다. 잠시 후 다시 시도해 주세요.`);
            return;
        }
        const response = JSON.parse(xhr.responseText);
        switch (response['result']) {
            case 'failure_suspended':
                dialog.showSimpleOk('로그인', '해당 계정은 사용이 정지된 상태입니다. 고객센터를 통해 문의해 주세요.');
                break;
            case 'success':
                location.href = '/user/info'    //로그인 성공 후 마이페이지로 이동
                break;
            default:
                dialog.showSimpleOk('로그인', '로그인에 실패하였습니다.\n다시 확인해 주세요.');
        }
    };
    xhr.open('POST', '/user/login');
    xhr.send(formData);
};