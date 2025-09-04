function showEditDialog(log) {
    dialog.show({
        title: '운동 기록 수정',
        isContentHtml: true,
        content: `
            <form id="editForm" class="edit-form">
                <div class="form-grid">
                    <div class="form-group">
                        <label>날짜/시간</label>
                        <input type="datetime-local" name="exerciseAt" value="${log.exerciseAt}" required />
                    </div>
                    <div class="form-group">
                        <label>운동 종류</label>
                        <select class="select" name="exerciseType" required>
                            <option value="cardio" ${log.exerciseType === 'cardio' ? 'selected' : ''}>유산소</option>
                            <option value="ball" ${log.exerciseType === 'ball' ? 'selected' : ''}>구기종목</option>
                            <option value="fit" ${log.exerciseType === 'fit' ? 'selected' : ''}>웨이트 트레이닝</option>
                            <option value="etc" ${log.exerciseType === 'etc' ? 'selected' : ''}>기타</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>운동 이름</label>
                        <input class="input" type="text" name="exerciseName" value="${log.exerciseName}" required />
                    </div>
                    <div class="form-group">
                        <label>운동 시간 (분)</label>
                        <input class="input" type="number" name="exerciseTime" value="${log.exerciseTime}" required />
                    </div>
                    <div class="form-group full-width">
                        <label>운동 상세</label>
                        <textarea class="textarea" name="detail" rows="3">${log.detail ?? ''}</textarea>
                    </div>
                    <div class="form-group full-width">
                        <label>메모</label>
                        <textarea class="textarea" name="memo" rows="3">${log.memo ?? ''}</textarea>
                    </div>
                </div>
            </form>
        `,
        buttons: [
            {
                caption: '저장',
                color: 'green',
                onclick: ($dialog) => {
                    const $form = $dialog.querySelector('form');
                    const formData = new FormData($form);
                    const payload = Object.fromEntries(formData.entries());
                    payload.id = log.id;

                    const xhr = new XMLHttpRequest();
                    xhr.open('PATCH', '/exercise/modify');
                    xhr.setRequestHeader('Content-Type', 'application/json');
                    xhr.onreadystatechange = () => {
                        if (xhr.readyState === XMLHttpRequest.DONE) {
                            const response = JSON.parse(xhr.responseText);
                            if (xhr.status >= 200 && xhr.status < 300) {
                                switch (response.result) {
                                    case 'success':
                                        dialog.hide($dialog);
                                        dialog.showSimpleOk("수정 완료", "운동 기록이 성공적으로 수정되었습니다.");
                                        updateTableRow(log.exerciseAt, { ...log, ...payload });
                                        break;
                                    case 'failure_session_expired':
                                        dialog.showSimpleOk("수정 실패", "세션이 만료되었습니다. 다시 로그인해주세요.");
                                        location.href = "/user/login";
                                        break;
                                    case 'failure_invalid_input':
                                        dialog.showSimpleOk("수정 실패", "입력값이 올바르지 않습니다.");
                                        break;
                                    case 'failure_not_found':
                                        dialog.showSimpleOk("수정 실패", "기록을 찾을 수 없습니다. 이미 삭제되었을 수 있습니다.");
                                        break;
                                    case 'failure_unauthorized':
                                        dialog.showSimpleOk("수정 실패", "수정 권한이 없습니다.");
                                        break;
                                    default:
                                        dialog.showSimpleOk("수정 실패", "알 수 없는 오류가 발생했습니다.");
                                }
                            } else {
                                dialog.showSimpleOk("수정 실패", `[${xhr.status}] 서버 오류가 발생했습니다.`);
                            }
                        }
                    };
                    xhr.send(JSON.stringify(payload));
                }
            },
            {
                caption: '취소',
                color: 'gray',
                onclick: ($dialog) => dialog.hide($dialog)
            }
        ]
    });
}

function updateTableRow(oldExerciseAt, updatedLog) {
    const $exerciseTableBody = document.getElementById('exerciseTableBody');
    const allRows = $exerciseTableBody.querySelectorAll('tr');

    for (const tr of allRows) {
        if (tr.dataset.exerciseAt === oldExerciseAt) {
            const newRow = createTableRow(updatedLog);
            newRow.style.transition = 'background-color 0.5s ease';
            newRow.style.backgroundColor = '#d4edda';
            $exerciseTableBody.replaceChild(newRow, tr);
            setTimeout(() => newRow.style.backgroundColor = '', 1000);
            break;
        }
    }
}
