const $deleteForm = document.getElementById('deleteForm');
const passwordRegex = new RegExp('^(?=.*[A-Za-z])(?=.*\\d)[A-Za-z\\d!@#$%^&*()]{8,20}$');

$deleteForm.onsubmit = (e) => {
    e.preventDefault();

    if ($deleteForm['password'].value === '') {
        $deleteForm['password'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '비밀번호를 입력해 주세요.';
        return false;
    }
    if (!passwordRegex.test($deleteForm['password'].value)) {
        $deleteForm['password'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '올바르지 않은 비밀번호입니다.';
        return false;
    }

    dialog.show({
        title: '회원 탈퇴',
        content: '정말로 회원 탈퇴를 진행 하시겠습니까?\n계정삭제시 모든 기록이 삭제되며 복구 불가능합니다.',
        buttons: [
            {
                caption: '계속 진행', color: 'red', onclick: ($dialog) => {
                    dialog.hide($dialog);
                    requestDeleteId();
                }
            },
            {
                caption: '취소', color: 'gray', onclick: ($dialog) => {
                    dialog.hide($dialog);
                }
            }
        ]
    });
};

const requestDeleteId = () => {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append('password', $deleteForm['password'].value);
    xhr.onreadystatechange = () => {
        if (xhr.readyState !== XMLHttpRequest.DONE) {
            return;
        }
        if (xhr.status < 200 || xhr.status >= 300) {
            dialog.showSimpleOk('회원 탈퇴', `[${xhr.status}] 요청을 처리하는 도중 오류가 발생하였습니다.\n잠시 후 다시 시도해 주세요.`);
            return;
        }
        const response = JSON.parse(xhr.responseText);
        switch (response['result']) {
            case 'failure':
                dialog.showSimpleOk('회원 탈퇴', '알 수 없는 이유로 회원 탈퇴에 실패하였습니다.\n잠시 후 다시 시도해 주세요.');
                break;
            case 'failure_inconsistent':
                dialog.showSimpleOk('회원 탈퇴', '비밀번호가 일치하지 않습니다.\n잠시 후 다시 시도해 주세요.');
                break;
            case 'success':
                dialog.showSimpleOk('회원 탈퇴', '회원 탈퇴 처리가 완료되었습니다.');
                break;
            default:
                dialog.showSimpleOk('회원 탈퇴', '알 수 없는 이유로 회원 탈퇴에 실패하였습니다.\n잠시 후 다시 시도해 주세요.');
                break;
        }
    };
    xhr.open('DELETE', '/user/delete');
    xhr.send(formData);
}