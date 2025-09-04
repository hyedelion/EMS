const $registerForm = document.getElementById('exerciseForm');

$registerForm.onsubmit = (e) => {
    e.preventDefault();
    const formData = new FormData($registerForm);
    const payload = Object.fromEntries(formData.entries());

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/exercise/register');
    xhr.setRequestHeader('Content-Type', 'application/json');

    xhr.onreadystatechange = () => {
        if (xhr.readyState !== XMLHttpRequest.DONE) return;

        if (xhr.status < 200 || xhr.status >= 300) {
            dialog.showSimpleOk('운동 등록 실패', `[${xhr.status}] 서버 오류가 발생했습니다.`);
            return;
        }

        const response = JSON.parse(xhr.responseText);
        console.log(response);


        switch (response.result) {
            case 'success':
                dialog.showSimpleOk('운동 등록 완료', '운동일지가 성공적으로 등록되었습니다.');
                $registerForm.reset();
                break;
            case 'failure_duplicated':
                dialog.showSimpleOk('운동 등록 실패', '동일한 시간대에 운동을 등록할 수 없습니다.');
                break;
            case 'failure_time_error':
                dialog.showSimpleOk('운동 등록 실패', '미래 시간의 운동은 등록할 수 없습니다.');
                break;
            case 'failure_invalid_type':
                dialog.showSimpleOk('운동 등록 실패', '입력값이 올바르지 않습니다.');
                break;
            case 'failure_session_expired':
                dialog.showSimpleOk('운동 등록 실패', '세션이 만료되었습니다. 다시 로그인해주세요.');
                location.href = "/user/login";
                break;
            default:
                dialog.showSimpleOk('운동 등록 실패', '알 수 없는 이유로 등록에 실패했습니다.');
        }
    };

    xhr.send(JSON.stringify(payload));
};
