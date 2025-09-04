function showDeleteDialog(log) {
    dialog.show({
        title: '운동 기록 삭제',
        isContentHtml: true,
        content: '해당 운동 기록을 삭제하시겠습니까?',
        buttons: [
            {
                caption: '확인',
                color: 'green',
                onclick: ($dialog) => {
                    const xhr = new XMLHttpRequest();
                    xhr.onreadystatechange = () => {
                        if (xhr.readyState !== XMLHttpRequest.DONE) return;
                        dialog.hide($dialog);

                        if (xhr.status < 200 || xhr.status >= 300) {
                            dialog.showSimpleOk('운동일지 삭제', `[${xhr.status}] 삭제 중 오류가 발생했습니다.`);
                            return;
                        }

                        const response = JSON.parse(xhr.responseText);
                        switch (response.result) {
                            case 'success':
                                dialog.showSimpleOk('운동일지 삭제', '운동일지를 성공적으로 삭제하였습니다.');
                                removeTableRow(log.exerciseAt);
                                break;
                            case 'failure_absent':
                                dialog.showSimpleOk('운동일지 삭제', '기록을 찾을 수 없습니다.');
                                break;
                            case 'failure_session_expired':
                                dialog.showSimpleOk('운동일지 삭제', '세션이 만료되었습니다. 다시 로그인해주세요.');
                                location.href = "/user/login";
                                break;
                            case 'failure_unauthorized':
                                dialog.showSimpleOk('운동일지 삭제', '삭제 권한이 없습니다.');
                                break;
                            default:
                                dialog.showSimpleOk('운동일지 삭제', '알 수 없는 오류가 발생했습니다.');
                        }
                    };
                    xhr.open('DELETE', '/exercise/delete');
                    xhr.setRequestHeader('Content-Type', 'application/json');
                    xhr.send(JSON.stringify({ id: log.id, exerciseAt: log.exerciseAt }));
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

function removeTableRow(exerciseAt) {
    const $exerciseTableBody = document.getElementById('exerciseTableBody');
    const rows = $exerciseTableBody.querySelectorAll('tr');
    for (const row of rows) {
        if (row.dataset.exerciseAt === exerciseAt) {
            row.remove();
            break;
        }
    }

    if ($exerciseTableBody.children.length === 0) {
        $exerciseTableBody.innerHTML = `<tr><td colspan="7">운동 일지가 없습니다.</td></tr>`;
    }
}
