const $recoverForm = document.getElementById('recoverForm');
const idRegex = new RegExp('^[A-Za-z0-9]{6,20}$');
const passwordRegex = new RegExp('^(?=.*[A-Za-z])(?=.*\\d)[A-Za-z\\d!@#$%^&*()]{8,20}$');
const nameRegex = new RegExp('^[가-힣]{2,10}$');
const telRegex = new RegExp('^01[016789]-\\d{3,4}-\\d{4}$');

$recoverForm['type'].forEach(($input) => {
    $input.addEventListener('input', () => {
        $recoverForm.querySelectorAll('input').forEach(($input) => {
            $input.nextElementSibling.classList.remove('-visible');
        });

        // 'input' 이벤트는 값 변화(체크 상태 변화 포함)가 일어났을때
        if ($recoverForm['type'].value === 'id') {
            $recoverForm['idRecoverName'].value = '';
            $recoverForm['idRecoverName'].focus();
            $recoverForm['idRecoverBirth'].value = '';
            $recoverForm['idRecoverTel'].value = '';
        } else if ($recoverForm['type'].value === 'password') {
            $recoverForm['passwordRecoverId'].value = '';
            $recoverForm['passwordRecoverId'].focus();
            $recoverForm['passwordRecoverName'].value = '';
            $recoverForm['passwordRecoverBirth'].value = '';
            $recoverForm['passwordRecoverTel'].value = '';
            $recoverForm['passwordRecoverPassword'].value = '';
            $recoverForm['passwordRecoverPasswordCheck'].value = '';
        }
    });
});


$recoverForm.onsubmit = (e) => {
    e.preventDefault();

    if ($recoverForm['type'].value === '') {
        return;
    }

    $recoverForm.querySelectorAll('input').forEach(($input) => {
        $input.nextElementSibling.classList.remove('-visible');
    });

    if ($recoverForm['type'].value === 'id') {
        if (!isValidIdRecover()) {
            return;
        }
        const xhr = new XMLHttpRequest();
        const formData = new FormData();
        formData.append('name', $recoverForm['idRecoverName'].value);
        formData.append('birth', $recoverForm['idRecoverBirth'].value);
        formData.append('tel', $recoverForm['idRecoverTel'].value);
        xhr.onreadystatechange = () => {
            if (xhr.readyState !== XMLHttpRequest.DONE) {
                return;
            }
            if (xhr.status < 200 || xhr.status >= 300) {
                dialog.showSimpleOk('계정찾기[아이디 찾기]', `[${xhr.status}] 요청을 처리하는 도중 오류가 발생하였습니다.\n잠시 후 다시 시도해 주세요.`);
                return;
            }
            const response = JSON.parse(xhr.responseText);
            switch (response['result']) {
                case 'failure':
                    dialog.showSimpleOk('계정찾기[아이디 찾기]', '알 수 없는 이유로 아이디 찾기에 실패하였습니다.\n잠시 후 다시 시도해 주세요.');
                    break;
                case 'failure_inconsistent':
                    dialog.showSimpleOk('계정찾기[아이디 찾기]', '입력한 데이터와 일치하는 데이터를 찾지 못 하였습니다.\n다시 확인해 주세요.');
                    break;
                case 'failure_suspended':
                    dialog.showSimpleOk('계정찾기[아이디 찾기]', `해당 계정[${response['id']}]은/는 정지된 상태입니다.\n관리자에게 문의 해주세요.`);
                    break;
                case 'failure_deleted':
                    dialog.showSimpleOk('계정찾기[아이디 찾기]', `해당 계정[${response['id']}]은/는 회원탈퇴 처리중에 있어 사용할 수 없습니다.\n관리자에게 문의 해주세요.`);
                    break;
                case 'success':
                    dialog.showSimpleOk('계정찾기[아이디 찾기]', `${$recoverForm['idRecoverName'].value}님의 아이디는 [${response['id']}]입니다.\n확인 버튼 클릭 시 로그인 페이지로 이동합니다.`, () => {
                        location.href = '/user/login'
                    });
                    break;
            }
        };
        xhr.open('POST', '/user/recover-id');
        xhr.send(formData);
    } else if ($recoverForm['type'].value === 'password') {
        if (!isValidPasswordRecover()) {
            return;
        }
        const xhr = new XMLHttpRequest();
        const formData = new FormData();
        formData.append('id', $recoverForm['passwordRecoverId'].value);
        formData.append('name', $recoverForm['passwordRecoverName'].value);
        formData.append('birth', $recoverForm['passwordRecoverBirth'].value);
        formData.append('tel', $recoverForm['passwordRecoverTel'].value);
        formData.append('password', $recoverForm['passwordRecoverPassword'].value);
        xhr.onreadystatechange = () => {
            if (xhr.readyState !== XMLHttpRequest.DONE) {
                return;
            }
            if (xhr.status < 200 || xhr.status >= 300) {
                dialog.showSimpleOk('계정찾기[비밀번호 재설정]', `[${xhr.status}] 요청을 처리하는 도중 오류가 발생하였습니다.\n잠시 후 다시 시도해 주세요.`);
                return;
            }
            const response = JSON.parse(xhr.responseText);
            switch (response['result']) {
                case 'failure':
                    dialog.showSimpleOk('계정찾기[비밀번호 재설정]', '알 수 없는 이유로 아이디 찾기에 실패하였습니다.\n잠시 후 다시 시도해 주세요.');
                    break;
                case 'failure_inconsistent':
                    dialog.showSimpleOk('계정찾기[비밀번호 재설정]', '입력한 데이터와 일치하는 데이터를 찾지 못 하였습니다.\n다시 확인해 주세요.');
                    break;
                case 'failure_suspended':
                    dialog.showSimpleOk('계정찾기[비밀번호 재설정]', `해당 계정[${$recoverForm['passwordRecoverId'].value}]은/는 정지된 상태로 비밀번호를 변경 할 수 없습니다.\n관리자에게 문의 해주세요.`);
                    break;
                case 'failure_deleted':
                    dialog.showSimpleOk('계정찾기[비밀번호 재설정]', `해당 계정[${$recoverForm['passwordRecoverId'].value}]은/는 회원탈퇴 처리중에 있어 비밀번호를 변경 할 수 없습니다.\n관리자에게 문의 해주세요.`);
                    break;
                case 'success':
                    dialog.showSimpleOk('계정찾기[비밀번호 재설정]', `${$recoverForm['passwordRecoverName'].value}님의 비밀번호가 재설정되었습니다.\n확인 버튼 클릭 시 로그인 페이지로 이동합니다.`, () => {
                        location.href = '/user/login'
                    });
                    break;
            }
        };
        xhr.open('POST', '/user/recover-password');
        xhr.send(formData);
    }
}

const isValidIdRecover = () => {
    if ($recoverForm['idRecoverName'].value === '') {
        $recoverForm['idRecoverName'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '이름을 입력해 주세요.';
        return false;
    }
    if (!nameRegex.test($recoverForm['idRecoverName'].value)) {
        $recoverForm['idRecoverName'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '올바르지 않은 이름입니다.';
        return false;
    }

    if ($recoverForm['idRecoverBirth'].value === '') {
        $recoverForm['idRecoverBirth'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '생일을 입력해 주세요.';
        return false;
    }
    const today = new Date().toISOString().split('T')[0];
    if ($recoverForm['idRecoverBirth'].value > today) {
        $recoverForm['idRecoverBirth'].focus();
        $recoverForm['idRecoverBirth'].nextElementSibling
            .setVisible(true)
            .innerText = '생일은 미래일 수 없습니다.';
        return false;
    }

    if ($recoverForm['idRecoverTel'].value === '') {
        $recoverForm['idRecoverTel'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '전화번호를 입력해 주세요.';
        return false;
    }
    if (!telRegex.test($recoverForm['idRecoverTel'].value)) {
        $recoverForm['idRecoverTel'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '올바르지 않은 전화번호입니다.';
        return false;
    }

    return true;
}

const isValidPasswordRecover = () => {
    if ($recoverForm['passwordRecoverId'].value === '') {
        $recoverForm['passwordRecoverId'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '아이디를 입력해 주세요.';
        return false;
    }
    if (!idRegex.test($recoverForm['passwordRecoverId'].value)) {
        $recoverForm['passwordRecoverId'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '올바르지 않은 아이디입니다.';
        return false;
    }

    if ($recoverForm['passwordRecoverName'].value === '') {
        $recoverForm['passwordRecoverName'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '이름을 입력해 주세요.';
        return false;
    }
    if (!nameRegex.test($recoverForm['passwordRecoverName'].value)) {
        $recoverForm['passwordRecoverName'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '올바르지 않은 이름입니다.';
        return false;
    }

    if ($recoverForm['passwordRecoverBirth'].value === '') {
        $recoverForm['passwordRecoverBirth'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '생일을 입력해 주세요.';
        return false;
    }
    const today = new Date().toISOString().split('T')[0];
    if ($recoverForm['passwordRecoverBirth'].value > today) {
        $recoverForm['passwordRecoverBirth'].focus();
        $recoverForm['passwordRecoverBirth'].nextElementSibling
            .setVisible(true)
            .innerText = '생일은 미래일 수 없습니다.';
        return false;
    }

    if ($recoverForm['passwordRecoverTel'].value === '') {
        $recoverForm['passwordRecoverTel'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '전화번호를 입력해 주세요.';
        return false;
    }
    if (!telRegex.test($recoverForm['passwordRecoverTel'].value)) {
        $recoverForm['passwordRecoverTel'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '올바르지 않은 전화번호입니다.';
        return false;
    }

    if ($recoverForm['passwordRecoverPassword'].value === '') {
        $recoverForm['passwordRecoverPassword'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '비밀번호를 입력해 주세요.';
        return false;
    }
    if (!passwordRegex.test($recoverForm['passwordRecoverPassword'].value)) {
        $recoverForm['passwordRecoverPassword'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '올바르지 않은 비밀번호입니다.';
        return false;
    }

    if ($recoverForm['passwordRecoverPasswordCheck'].value === '') {
        $recoverForm['passwordRecoverPasswordCheck'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '비밀번호를 한 번 더 입력해 주세요.';
        return false;
    }
    if ($recoverForm['passwordRecoverPassword'].value !== $recoverForm['passwordRecoverPasswordCheck'].value) {
        $recoverForm['passwordRecoverPasswordCheck'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '비밀번호가 일치하지 않습니다.';
        return false;
    }

    return true;
}