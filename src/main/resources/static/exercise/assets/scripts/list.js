const $filterForm = document.getElementById('filterForm');
const $exerciseTableBody = document.getElementById('exerciseTableBody');
const $tableSection = document.getElementById('tableSection');

function translateType(type) {
    switch (type) {
        case 'cardio': return '유산소';
        case 'ball': return '구기종목';
        case 'fit': return '웨이트 트레이닝';
        case 'etc': return '기타';
        default: return type;
    }
}

function formatDate(dateTime) {
    if (!dateTime) return ['', ''];
    return dateTime.split('T');
}

$filterForm.onsubmit = (e) => {
    e.preventDefault();

    const formData = new FormData($filterForm);
    const params = new URLSearchParams();

    const startDate = formData.get('startDate');
    const endDate = formData.get('endDate');
    const range = formData.get('range');
    const type = formData.get('type');
    const today = new Date().toISOString().split('T')[0];

    const ignoreDates = range && range !== '';

    if (!ignoreDates) {
        if (startDate && endDate && startDate > endDate) {
            dialog.showSimpleOk('입력 오류', '시작일은 종료일보다 빠르거나 같아야 합니다.');
            return;
        }

        if ((startDate && startDate > today) || (endDate && endDate > today)) {
            dialog.showSimpleOk('입력 오류', '미래 날짜는 조회할 수 없습니다.');
            return;
        }

        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
    }

    if (range) params.append('range', range);
    if (type) params.append('type', type);

    const xhr = new XMLHttpRequest();
    xhr.open('GET', '/exercise/exercise-logs?' + params.toString());

    xhr.onreadystatechange = () => {
        if (xhr.readyState !== XMLHttpRequest.DONE) return;

        $exerciseTableBody.innerHTML = '';

        if (xhr.status < 200 || xhr.status >= 300) {
            dialog.showSimpleOk('운동 일지 조회 실패', `[${xhr.status}] 서버 오류가 발생했습니다.`);
            return;
        }

        const response = JSON.parse(xhr.responseText);

        if (response.result === 'success') {
            const logs = response.logs;

            if (!Array.isArray(logs) || logs.length === 0) {
                $exerciseTableBody.innerHTML = `<tr><td colspan="7">운동 일지가 없습니다.</td></tr>`;
            } else {
                for (const log of logs) {
                    const row = createTableRow(log);
                    $exerciseTableBody.append(row);
                }
            }

            $tableSection.style.display = 'block';
            return;
        }


        switch (response.result) {
            case 'failure_session_expired':
                dialog.showSimpleOk('운동일지 조회', '로그인이 만료되었습니다. 다시 로그인 후 시도해 주세요.');
                location.href = "/user/login";
                break;
            case 'failure_invalid_range':
                dialog.showSimpleOk('운동일지 조회', '시작일은 종료일보다 늦을 수 없습니다.');
                break;
            case 'failure_invalid_type':
                dialog.showSimpleOk('운동일지 조회', '운동 종류가 유효하지 않습니다.');
                break;
            case 'failure':
            default:
                dialog.showSimpleOk('운동일지 조회', response.message || '알 수 없는 이유로 조회에 실패하였습니다.');
                break;
        }
    };

    xhr.send();
};

function createTableRow(log) {
    const tr = document.createElement('tr');
    tr.dataset.exerciseAt = log.exerciseAt;
    const [date, time] = formatDate(log.exerciseAt);

    tr.innerHTML = `
        <td>${date}<br>${time}</td>
        <td>${translateType(log.exerciseType)}</td>
        <td>${log.exerciseName ?? '-'}</td>
        <td>${log.exerciseTime ?? '-'}분</td>
        <td>${log.detail ?? '-'}</td>
        <td class="memo">${log.memo ?? '-'}</td>
        <td class="button"></td>
    `;

    const $btnTd = tr.querySelector('td:last-child');

    const modifyBtn = document.createElement('button');
    modifyBtn.type = 'button';
    modifyBtn.className = '-object-button --color-blue modify';
    modifyBtn.textContent = '수정';
    modifyBtn.addEventListener('click', () => showEditDialog(log));

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = '-object-button --color-red delete';
    deleteBtn.textContent = '삭제';
    deleteBtn.addEventListener('click', () => showDeleteDialog(log));

    $btnTd.append(modifyBtn, deleteBtn);
    return tr;
}
