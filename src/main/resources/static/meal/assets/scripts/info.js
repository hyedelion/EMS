const $mealForm = document.getElementById('mealForm');
const $mealGridForm = document.getElementById('mealGridForm');
const $mealAddButton = $mealForm.querySelector(':scope > .mealAdd >.addButton');
const $mealSearchButton = $mealGridForm.querySelector(':scope > .search > .label > .-object-button.search');
const $mealResetButton = $mealGridForm.querySelector(':scope > .search > .label > .-object-button.reset');

const kcalRegex = new RegExp('^[0-9]{0,5}$');

const updateMealType = (selectName) => {
    const xhr = new XMLHttpRequest();
    xhr.onreadystatechange = () => {
        if (xhr.readyState !== XMLHttpRequest.DONE) {
            return;
        }
        if (xhr.status < 200 || xhr.status >= 300) {
            dialog.showSimpleOk('식단 구분', `[${xhr.status}] 식단 구분을 가져오지 못하였습니다.\n 잠시 후 다시 시도해 주세요.`);
            return;
        }
        const response = JSON.parse(xhr.responseText);

        selectName.innerHTML = '';
        let mealTypeHtml = '<option disabled hidden selected value="-1">식사 구분 선택</option>';
        for (const mealType of response) {
            mealTypeHtml += `
                <option value="${mealType['type']}">${mealType['displayText']}</option>
            `;
        }
        selectName.innerHTML = mealTypeHtml;
    };
    xhr.open('GET', '/meal/meal-type');
    xhr.send();
}

const loadMealLog = (mealAt, mealType) => {
    const $gridBox = $mealGridForm.querySelector(':scope > .gridBox');
    $gridBox.innerHTML = '';

    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    if (mealAt !== undefined) {
        formData.append(`mealAt`, mealAt);
    }
    if (mealType !== undefined) {
        formData.append(`mealType`, mealType);
    }
    xhr.onreadystatechange = () => {
        if (xhr.readyState !== XMLHttpRequest.DONE) {
            return;
        }
        if (xhr.status < 200 || xhr.status >= 300) {
            dialog.showSimpleOk('식단 정보', `[${xhr.status}] 식단을 불러오지 못하였습니다.\n 잠시 후 다시 시도해 주세요.`);
            return;
        }
        const mealLogs = JSON.parse(xhr.responseText);
        if (mealLogs.length === 0) {
            $mealGridForm.querySelector(':scope > .noResult').classList.add('-visible');
        } else {
            $mealGridForm.querySelector(':scope > .noResult').classList.remove('-visible');

            let boxHtml = '';
            for (const mealLog of mealLogs) {
                let displayText;
                switch (mealLog['mealType']) {
                    case 'breakfast':
                        displayText = '아침';
                        break;
                    case 'lunch':
                        displayText = '점심';
                        break;
                    case 'dinner':
                        displayText = '저녁';
                        break;
                    default:
                        displayText = 'error';
                }

                boxHtml += `
            <div class="mealLogBox">
                    <div class="titleBox">
                        <span class="title">${mealLog['mealAt']}</span>
                        <span class="type">${displayText}</span>
                    </div>
                    <div class="contentBox">
                        <span class="kcal">${mealLog['kcal'] == null ? '　' : mealLog['kcal'] + 'kcal'}</span>
                        <span class="content">${mealLog['mealInput']}</span>
                    </div>
                    <div class="stretch" role="none"></div>
                    <div class="button-container">
                        <button name="update" class="-object-button --color-blue" type="button" data-at="${mealLog['mealAt']}" data-type="${mealLog['mealType']}">수정</button>
                        <button name="delete" class="-object-button --color-red" type="button" data-at="${mealLog['mealAt']}" data-type="${mealLog['mealType']}">삭제</button>
                    </div>
                </div>                
            `;
            }
            $gridBox.innerHTML = boxHtml;

            // 수정 버튼 선택 시 동작
            $mealGridForm.querySelectorAll('button[name="update"]').forEach(($button) => {
                $button.addEventListener('click', () => {
                    showMealInfoDialog($button.dataset['at'], $button.dataset['type']);
                });
            });
            $mealGridForm.querySelectorAll('button[name="delete"]').forEach(($button) => {
                $button.addEventListener('click', () => {
                    deleteMealLog($button.dataset['at'], $button.dataset['type']);
                });
            });
        }
    };
    xhr.open('POST', `/meal/list`);
    xhr.send(formData);
};

const deleteMealLog = (mealAt, mealType) => {
    dialog.show({
        title: '식단 삭제',
        isContentHtml: true,
        content: '해당 식단 기록을 삭제하시겠습니까?',
        buttons: [
            {
                caption: '확인',
                color: 'green',
                onclick: ($dialog) => {
                    const xhr = new XMLHttpRequest();
                    const formData = new FormData();
                    formData.append(`mealAt`, mealAt);
                    formData.append(`mealType`, mealType);
                    xhr.onreadystatechange = () => {
                        if (xhr.readyState !== XMLHttpRequest.DONE) {
                            return;
                        }
                        dialog.hide($dialog);
                        if (xhr.status < 200 || xhr.status >= 300) {
                            dialog.showSimpleOk('식단 식단', `[${xhr.status}] 식단을 삭제하지 못하였습니다.\n 잠시 후 다시 시도해 주세요.`);
                            return;
                        }
                        const response = JSON.parse(xhr.responseText);
                        switch (response['result']) {
                            case 'success':
                                dialog.showSimpleOk('식단 삭제', '삭제되었습니다.');
                                loadMealLog();
                                break;
                            default:
                                alert('알 수 없는 이유로 식단을 삭제하지 못하였습니다. 잠시 후 다시 시도해 주세요.');
                        }
                    };
                    xhr.open('DELETE', '/meal/info');
                    xhr.send(formData);
                }
            },
            {
                caption: '취소',
                color: 'gray',
                onclick: ($dialog) => dialog.hide($dialog)
            }
        ]
    });
};


$mealAddButton.addEventListener('click', () => {
    $mealForm.querySelector(':scope > .mealItem').classList.toggle('-visible');
    if ($mealForm.querySelector(':scope > .mealItem').classList.contains('-visible')) {
        $mealAddButton.innerText = "- 닫기";
    } else {
        $mealAddButton.innerText = "+ 추가";
    }
});

$mealSearchButton.addEventListener('click', () => {
    loadMealLog($mealGridForm['searchMealAt'].value, $mealGridForm['searchMealType'].value);
});

$mealResetButton.addEventListener('click', () => {
    $mealGridForm['searchMealAt'].value = null;
    updateMealType($mealGridForm['searchMealType']);
});

$mealForm.onsubmit = (e) => {
    e.preventDefault();

    const mealType = $mealForm['mealType'].value;
    const mealAt = $mealForm['mealAt'].value;
    const mealInput = $mealForm['mealInput'].value;
    const kcal = $mealForm['kcal'].value;

    if (mealType === null || mealType === '-1') {
        dialog.showSimpleOk('식단 등록', `식사 구분을 선택해주세요.`);
        return;
    }
    if (mealAt === null || mealAt === '') {
        dialog.showSimpleOk('식단 등록', `식사 일자를 입력해주세요.`);
        return;
    }
    if (mealInput === null || mealInput === '') {
        dialog.showSimpleOk('식단 등록', `식사를 입력해주세요.`);
        return;
    }
    if (!kcalRegex.test(kcal)) {
        dialog.showSimpleOk('식단 등록', `칼로리 값은 숫자로 입력해주세요.`);
        return;
    }

    const xhr = new XMLHttpRequest();
    const formData = new FormData();

    formData.append('mealType', mealType);
    formData.append('mealAt', mealAt);
    formData.append('mealInput', mealInput);
    formData.append('kcal', kcal);

    xhr.onreadystatechange = () => {
        if (xhr.readyState !== XMLHttpRequest.DONE) {
            return;
        }
        if (xhr.status < 200 || xhr.status >= 300) {
            dialog.showSimpleOk('식단 등록', `[${xhr.status}] 식단을 수정하지 못하였습니다. 잠시 후 다시 시도해 주세요.`);
            return;
        }
        const response = JSON.parse(xhr.responseText);
        switch (response['result']) {
            case 'failure':
                dialog.showSimpleOk('식단 등록', '알 수 없는 이유로 등록에 실패하였습니다.');
                break;
            case 'failure_duplicate_meal':
                dialog.showSimpleOk('식단 등록', '이미 등록된 식단이 있습니다.');
                break;
            case 'failure_time_error':
                dialog.showSimpleOk('식단 등록', '식사 일자는 현재보다 미래일 수 없습니다.');
                break;
            case 'failure_kcal_max':
                dialog.showSimpleOk('식단 등록', '칼로리 값은 10,000을 넘길 수 없습니다.');
                break;
            case 'success':
                dialog.showSimpleOk('식단 등록', '식단을 성공적으로 등록하였습니다.');
                loadMealLog();
                document.getElementById('reset').click();
                break;
            default:
                alert('알 수 없는 이유로 등록에 실패하였습니다.');
        }
    };
    xhr.open('POST', '/meal/info');
    xhr.send(formData);
};

// 식단 내 수정 버튼 클릭 시 mealInfoDialog 표출
const $mealInfoDialog = document.getElementById('mealInfoDialog');
const $mealInfoDialogForm = document.getElementById('mealInfoDialogForm');

const showMealInfoDialog = (mealAt, mealType) => {
    $mealInfoDialog.classList.add('-visible');

    const $mealAt = document.getElementById('mealInfoDialogAt');
    const $mealType = document.getElementById('mealInfoDialogType');
    const $mealInfoDialogInput = document.getElementById('mealInfoDialogInput');
    const $mealInfoDialogInputKcal = document.getElementById('mealInfoDialogInputKcal');

    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append(`mealAt`, mealAt);
    formData.append(`mealType`, mealType);
    xhr.onreadystatechange = () => {
        if (xhr.readyState !== XMLHttpRequest.DONE) {
            return;
        }
        if (xhr.status < 200 || xhr.status >= 300) {
            dialog.showSimpleOk('식단 정보', `[${xhr.status}] 식단정보을 불러오지 못하였습니다.\n 잠시 후 다시 시도해 주세요.`);
            return;
        }
        const response = JSON.parse(xhr.responseText);
        let displayText;
        switch (response[0]['mealType']) {
            case 'breakfast':
                displayText = '아침';
                break;
            case 'lunch':
                displayText = '점심';
                break;
            case 'dinner':
                displayText = '저녁';
                break;
            default:
                displayText = 'error';
        }

        $mealAt.value = response[0]['mealAt'];
        $mealType.value = displayText;
        $mealInfoDialogInput.value = response[0]['mealInput'];
        $mealInfoDialogInputKcal.value = response[0]['kcal'];
    };
    xhr.open('POST', `/meal/list`);
    xhr.send(formData);
};

const hideMealInfoDialog = () => {
    $mealInfoDialog.classList.remove('-visible');
};

$mealInfoDialogForm.onsubmit = (e) => {
    e.preventDefault();

    const $mealAt = document.getElementById('mealInfoDialogAt');
    const $mealType = document.getElementById('mealInfoDialogType');
    const $mealInfoDialogInput = document.getElementById('mealInfoDialogInput');
    const $mealInfoDialogInputKcal = document.getElementById('mealInfoDialogInputKcal');

    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append('mealAt', $mealAt.value);
    formData.append('mealType', $mealType.value);
    if ($mealInfoDialogInput.value === '') {
        dialog.showSimpleOk('식단 수정', `식사를 입력해주세요.`);
        return;
    } else {
        formData.append('mealInput', $mealInfoDialogInput.value);
    }
    if (!kcalRegex.test($mealInfoDialogInputKcal.value)) {
        dialog.showSimpleOk('식단 수정', `칼로리 값은 숫자로 입력해주세요.`);
        return;
    } else {
        formData.append('kcal', $mealInfoDialogInputKcal.value);
    }
    xhr.onreadystatechange = () => {
        if (xhr.readyState !== XMLHttpRequest.DONE) {
            return;
        }
        if (xhr.status < 200 || xhr.status >= 300) {
            dialog.showSimpleOk('식단 수정', `[${xhr.status}] 식단을 수정하지 못하였습니다. 잠시 후 다시 시도해 주세요.`);
            return;
        }
        const response = JSON.parse(xhr.responseText);
        switch (response['result']) {
            case 'failure':
                dialog.showSimpleOk('식단 수정', '알 수 없는 이유로 등록에 실패하였습니다.');
                break;
            case 'failure_kcal_max':
                dialog.showSimpleOk('식단 수정', '칼로리 값은 10,000을 넘길 수 없습니다.');
                break;
            case 'success':
                dialog.showSimpleOk('식단 수정', '식단이 수정 되었습니다.');
                hideMealInfoDialog();
                loadMealLog();
                break;
            default:
                alert('알 수 없는 이유로 수정에 실패하였습니다.');
        }
    };
    xhr.open('PATCH', '/meal/update-meal');
    xhr.send(formData);
};

// 취소 버튼 선택 시 동작
$mealInfoDialog.querySelector(':scope > #mealInfoDialogForm > .mealInfoItem > .button-container> .-object-button.cancel').onclick = () => hideMealInfoDialog();
$mealInfoDialog.addEventListener('mouseup', (mouseupEvent) => {
    if (mouseupEvent.target === mouseupEvent.currentTarget) {
        $mealInfoDialog.classList.remove('visible');
    }
});

// grid 변경
$mealGridForm.querySelector(':scope > .search > .one').onclick = () => {
    $mealGridForm.querySelector(':scope > .gridBox').style.gridTemplateColumns = 'repeat(1, 1fr)';
};
$mealGridForm.querySelector(':scope > .search > .two').onclick = () => {
    $mealGridForm.querySelector(':scope > .gridBox').style.gridTemplateColumns = 'repeat(2, 1fr)';
};
$mealGridForm.querySelector(':scope > .search > .three').onclick = () => {
    $mealGridForm.querySelector(':scope > .gridBox').style.gridTemplateColumns = 'repeat(3, 1fr)';
};
$mealGridForm.querySelector(':scope > .search > .four').onclick = () => {
    $mealGridForm.querySelector(':scope > .gridBox').style.gridTemplateColumns = 'repeat(4, 1fr)';
};

updateMealType($mealForm['mealType']);
updateMealType($mealGridForm['searchMealType']);
updateMealType($mealInfoDialogForm['mealInfoDialogType']);
loadMealLog();