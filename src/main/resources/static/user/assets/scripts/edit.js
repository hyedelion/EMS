const $editForm = document.getElementById('editForm');
const passwordRegex = new RegExp('^(?=.*[A-Za-z])(?=.*\\d)[A-Za-z\\d!@#$%^&*()]{8,20}$');
const nameRegex = new RegExp('^[가-힣]{2,10}$');
const telRegex = new RegExp('^01[016789]-\\d{3,4}-\\d{4}$');


$editForm.onsubmit = (e) => {
    e.preventDefault();

    $editForm.querySelectorAll('.warning').forEach(($warning) => {
        $warning.classList.remove('-visible');
    });

    if ($editForm['password'].value === '') {
        $editForm['password'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '비밀번호를 입력해 주세요.';
        return;
    }
    if (!passwordRegex.test($editForm['password'].value)) {
        $editForm['password'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '올바르지 않은 비밀번호입니다.';
        return;
    }

    if ($editForm['name'].value === '') {
        $editForm['name'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '이름을 입력해 주세요.';
        return;
    }
    if (!nameRegex.test($editForm['name'].value)) {
        $editForm['name'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '올바르지 않은 이름입니다.';
        return;
    }

    if ($editForm['birth'].value === '') {
        $editForm['birth'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '생일을 입력해 주세요.';
        return;
    }
    const today = new Date().toISOString().split('T')[0];
    if ($editForm['birth'].value > today) {
        $editForm['birth'].focus();
        $editForm['birth'].nextElementSibling
            .setVisible(true)
            .innerText = '생일은 미래일 수 없습니다.';
        return;
    }

    if ($editForm['tel'].value === '') {
        $editForm['tel'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '전화번호를 입력해 주세요.';
        return;
    }
    if (!telRegex.test($editForm['tel'].value)) {
        $editForm['tel'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '올바르지 않은 전화번호입니다.';
        return;
    }

    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append('password', $editForm['password'].value);
    formData.append('name', $editForm['name'].value);
    formData.append('birth', $editForm['birth'].value);
    formData.append('tel', $editForm['tel'].value);
    formData.append('gender', $editForm['gender'].value);
    if ($editForm['address_sido'].value !== '') {
        formData.append('addressSido', $editForm['address_sido'].value);
    }
    if ($editForm['address_gugun'].value !== '') {
        formData.append('addressGugun', $editForm['address_gugun'].value);
    }
    if ($editForm['height'].value !== '') {
        if ($editForm['height'].value > 300 || $editForm['height'].value < 100) {
            $editForm['height'].focusAndSelect();
            $editForm['height'].parentNode.querySelector(':scope > .warning')
                .setVisible(true)
                .innerText = '키 입력 값으로 100 ~ 300 사이의 숫자를 입력해주세요';
            return;
        }
        formData.append('height', $editForm['height'].value);
    }
    if ($editForm['weight'].value !== '') {
        if ($editForm['weight'].value > 200 || $editForm['weight'].value < 30) {
            $editForm['weight'].focusAndSelect();
            $editForm['weight'].parentNode.querySelector(':scope > .warning')
                .setVisible(true)
                .innerText = '몸무게 입력 값으로 30 ~ 200 사이의 숫자를 입력해주세요';
            return;
        }
        formData.append('weight', $editForm['weight'].value);
    }

    xhr.onreadystatechange = () => {
        if (xhr.readyState !== XMLHttpRequest.DONE) {
            return;
        }
        if (xhr.status < 200 || xhr.status >= 300) {
            dialog.showSimpleOk('회원 수정', `[${xhr.status}] 주소 목록을 가져오는 도중 오류가 발생하였습니다.\n잠시 후 다시 시도해 주세요.`);
            return;
        }

        const response = JSON.parse(xhr.responseText);
        switch (response['result']) {
            case 'failure':
                dialog.showSimpleOk('회원 수정', '알 수 없는 이유로 회원가입에 실패하였습니다.\n잠시 후 다시 시도해 주세요.');
                break;
            case 'failure_session_expired':
                dialog.showSimpleOk('회원 수정', '알 수 없는 이유로 회원가입에 실패하였습니다.\n잠시 후 다시 시도해 주세요.');
                break;
            case 'failure_inconsistent':
                dialog.showSimpleOk('회원 수정', '본인인증에 실패 하였습니다.\n다시 확인해 주세요.');
                break;
            case 'success':
                dialog.show({
                    title: '회원 수정',
                    content: '회원 수정이 성공적으로 이루어 졌습니다.',
                    buttons: [
                        {
                            caption: '계속 진행', color: 'red', onclick: ($dialog) => {
                                location.href = '/user/info';
                            }
                        }
                    ]
                });
                dialog.showSimpleOk('회원 수정', '회원 수정이 성공적으로 이루어 졌습니다.');
                location.href = '/user/info';
                break;
            default:
                dialog.showSimpleOk('회원 수정', '알 수 없는 이유로 회원가입에 실패하였습니다.\n잠시 후 다시 시도해 주세요.');
                break;
        }
    };
    xhr.open('PATCH', '/user/edit');
    xhr.send(formData);
}



const updateAddressSido = () => {
    const xhr = new XMLHttpRequest();
    xhr.onreadystatechange = () => {
        if (xhr.readyState !== XMLHttpRequest.DONE) {
            return;
        }
        if (xhr.status < 200 || xhr.status >= 300) {
            dialog.showSimpleOk('회원 수정', `[${xhr.status}] 주소 목록을 가져오는 도중 오류가 발생하였습니다.\n잠시 후 다시 시도해 주세요.`);
            return;
        }

        const response = JSON.parse(xhr.responseText);
        $editForm['address_sido'].innerHTML = '';
        let addressSidoHtml = '<option value="" selected>시/도 선택</option>';
        const sidoList = JSON.parse(response['sidoList']);
        for (const sido of sidoList) {
            addressSidoHtml += `
                <option ${sido === response['selectValue'] ? 'selected' : ''} value="${sido}">${sido}</option>
            `;
        }
        $editForm['address_sido'].innerHTML = addressSidoHtml;
        updateAddressGugun();
    };
    xhr.open('GET', '/user/address-sido');
    xhr.send();
}

const updateAddressGugun = () => {
    const xhr = new XMLHttpRequest();
    xhr.onreadystatechange = () => {
        if (xhr.readyState !== XMLHttpRequest.DONE) {
            return;
        }
        if (xhr.status < 200 || xhr.status >= 300) {
            dialog.showSimpleOk('회원 수정', `[${xhr.status}] 주소 목록을 가져오는 도중 오류가 발생하였습니다.\n잠시 후 다시 시도해 주세요.`);
            return;
        }

        const response = JSON.parse(xhr.responseText);
        $editForm['address_gugun'].innerHTML = '';
        let addressGugunHtml = '<option value="" selected>세부 선택</option>';
        const gugunList = JSON.parse(response['gugunList']);
        for (const gugun of gugunList) {
            addressGugunHtml += `
                <option ${gugun === response['selectValue'] ? 'selected' : ''} value="${gugun}">${gugun}</option>
            `;
        }
        $editForm['address_gugun'].innerHTML = addressGugunHtml;
    };
    xhr.open('GET', `/user/address-gugun?address_sido=${$editForm['address_sido'].value}`);
    xhr.send();
}
$editForm['address_sido'].addEventListener('change', updateAddressGugun);

updateAddressSido();
