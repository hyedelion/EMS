const $registerForm = document.getElementById('registerForm');
const idRegex = new RegExp('^[A-Za-z0-9]{6,20}$');
const passwordRegex = new RegExp('^(?=.*[A-Za-z])(?=.*\\d)[A-Za-z\\d!@#$%^&*()]{8,20}$');
const nameRegex = new RegExp('^[가-힣]{2,10}$');
const telRegex = new RegExp('^01[016789]-\\d{3,4}-\\d{4}$');

$registerForm.onsubmit = (e) => {
    e.preventDefault();

    $registerForm.querySelectorAll('input').forEach(($input) => {
        $input.nextElementSibling.classList.remove('-visible');
    });
    if ($registerForm['id'].value === '') {
        $registerForm['id'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '아이디를 입력해 주세요.';
        return;
    }
    if (!idRegex.test($registerForm['id'].value)) {
        $registerForm['id'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '올바르지 않은 아이디입니다.';
        return;
    }


    if ($registerForm['password'].value === '') {
        $registerForm['password'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '비밀번호를 입력해 주세요.';
        return;
    }
    if (!passwordRegex.test($registerForm['password'].value)) {
        $registerForm['password'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '올바르지 않은 비밀번호입니다.';
        return;
    }

    if ($registerForm['passwordCheck'].value === '') {
        $registerForm['passwordCheck'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '비밀번호를 한 번 더 입력해 주세요.';
        return;
    }
    if ($registerForm['password'].value !== $registerForm['passwordCheck'].value) {
        $registerForm['passwordCheck'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '비밀번호가 일치하지 않습니다.';
        return;
    }

    if ($registerForm['name'].value === '') {
        $registerForm['name'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '이름을 입력해 주세요.';
        return;
    }
    if (!nameRegex.test($registerForm['name'].value)) {
        $registerForm['name'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '올바르지 않은 이름입니다.';
        return;
    }

    if ($registerForm['name'].value === '') {
        $registerForm['name'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '이름을 입력해 주세요.';
        return;
    }
    if (!nameRegex.test($registerForm['name'].value)) {
        $registerForm['name'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '올바르지 않은 이름입니다.';
        return;
    }

    if ($registerForm['birth'].value === '') {
        $registerForm['birth'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '생일을 입력해 주세요.';
        return;
    }
    const today = new Date().toISOString().split('T')[0];
    if ($registerForm['birth'].value > today) {
        $registerForm['birth'].focus();
        $registerForm['birth'].nextElementSibling
            .setVisible(true)
            .innerText = '생일은 미래일 수 없습니다.';
        return;
    }

    if ($registerForm['tel'].value === '') {
        $registerForm['tel'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '전화번호를 입력해 주세요.';
        return;
    }
    if (!telRegex.test($registerForm['tel'].value)) {
        $registerForm['tel'].focusAndSelect()
            .nextElementSibling
            .setVisible(true)
            .innerText = '올바르지 않은 전화번호입니다.';
        return;
    }

    if (!$registerForm['agreeTerm'].checked) {
        dialog.showSimpleOk('회원가입', '서비스 이용약관을 읽고 동의해 주세요.');
        return;
    }

    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append('id', $registerForm['id'].value);
    formData.append('password', $registerForm['password'].value);
    formData.append('name', $registerForm['name'].value);
    formData.append('birth', $registerForm['birth'].value);
    formData.append('tel', $registerForm['tel'].value);
    formData.append('gender', $registerForm['gender'].value);
    if ($registerForm['address_sido'].value !== '') {
        formData.append('addressSido', $registerForm['address_sido'].value);
    }
    if ($registerForm['address_gugun'].value !== '') {
        formData.append('addressGugun', $registerForm['address_gugun'].value);
    }
    if ($registerForm['height'].value !== '') {
        if ($registerForm['height'].value > 300 || $registerForm['height'].value < 100) {
            $registerForm['height'].focusAndSelect()
                .nextElementSibling
                .setVisible(true)
                .innerText = '100 ~ 300 사이의 숫자를 입력해주세요';
            return;
        }
        formData.append('height', $registerForm['height'].value);
    }
    if ($registerForm['weight'].value !== '') {
        if ($registerForm['weight'].value > 200 || $registerForm['weight'].value < 30) {
            $registerForm['weight'].focusAndSelect()
                .nextElementSibling
                .setVisible(true)
                .innerText = '30 ~ 200 사이의 숫자를 입력해주세요';
            return;
        }
        formData.append('weight', $registerForm['weight'].value);
    }
    formData.append('isMarketingChecked', $registerForm['agreeMarketing'].checked);
    xhr.onreadystatechange = () => {
        if (xhr.readyState !== XMLHttpRequest.DONE) {
            return;
        }
        if (xhr.status < 200 || xhr.status >= 300) {
            dialog.showSimpleOk('회원가입', `[${xhr.status}] 회원가입 도중 오류가 발생하였습니다.\n잠시 후 다시 시도해 주세요.`);
            return;
        }

        const response = JSON.parse(xhr.responseText);
        switch (response['result']) {
            case 'failure':
                dialog.showSimpleOk('회원가입', '알 수 없는 이유로 회원가입에 실패하였습니다.\n잠시 후 다시 시도해 주세요.');
                break;
            case 'failure_id_not_available':
                dialog.showSimpleOk('회원가입', `입력한 ID "${$registerForm['id'].value}"은/는 이미 사용 중입니다.`);
                break;
            case 'failure_tel_not_available':
                dialog.showSimpleOk('회원가입', `입력한 전화번호 "${$registerForm['tel'].value}"은/는 이미 사용 중입니다.`);
                break;
            case 'success':
                dialog.showSimpleOk('회원가입', '회원가입해 주셔서 감사합니다.\n확인 버튼을 클락하여 로그인 페이지로 이동합니다.', () => {
                    location.href = '/user/login'
                });
                break;
            default:
                dialog.showSimpleOk('회원가입', '알 수 없는 이유로 회원가입에 실패하였습니다.\n잠시 후 다시 시도해 주세요.');
        }
    };
    xhr.open('POST', '/user/register');
    xhr.send(formData);
};

const updateAddressSido = () => {
    const xhr = new XMLHttpRequest();
    xhr.onreadystatechange = () => {
        if (xhr.readyState !== XMLHttpRequest.DONE) {
            return;
        }
        if (xhr.status < 200 || xhr.status >= 300) {
            dialog.showSimpleOk('회원가입', `[${xhr.status}] 주소 목록을 가져오는 도중 오류가 발생하였습니다.\n잠시 후 다시 시도해 주세요.`);
            return;
        }

        const response = JSON.parse(xhr.responseText);

        $registerForm['address_sido'].innerHTML = '';
        let addressSidoHtml = '<option value="" selected>시/도 선택</option>';
        const sidoList = JSON.parse(response['sidoList']);
        for (const sido of sidoList) {
            addressSidoHtml += `
                <option value="${sido}">${sido}</option>
            `;
        }
        $registerForm['address_sido'].innerHTML = addressSidoHtml;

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
            dialog.showSimpleOk('회원가입', `[${xhr.status}] 주소 목록을 가져오는 도중 오류가 발생하였습니다.\n잠시 후 다시 시도해 주세요.`);
            return;
        }

        const response = JSON.parse(xhr.responseText);

        $registerForm['address_gugun'].innerHTML = '';
        let addressGugunHtml = '<option value="" selected>세부 선택</option>';
        const gugunList = JSON.parse(response['gugunList']);
        for (const gugun of gugunList) {
            addressGugunHtml += `
                <option value="${gugun}">${gugun}</option>
            `;
        }
        $registerForm['address_gugun'].innerHTML = addressGugunHtml;

    };
    xhr.open('GET', `/user/address-gugun?address_sido=${$registerForm['address_sido'].value}`);
    xhr.send();
}
$registerForm['address_sido'].addEventListener('change', updateAddressGugun);

updateAddressSido();