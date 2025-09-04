const $newInfo = document.getElementById('new-info');
const $insertInbodyButton = $newInfo.querySelector(':scope > .inbody-form > .button');
const $modifyInbodyButton = document.getElementById('modifyInbodyButton');
const $inbodyDialog = document.getElementById('inbodyDialog');
const $inbodyDialogForm = document.getElementById('inbodyDialogForm');

$insertInbodyButton.addEventListener('click', () => {
    const date = document.getElementById("date").value;
    const height = document.getElementById("height").value;
    const weight = document.getElementById("weight").value;
    const muscle = document.getElementById("muscle").value;
    const fat = document.getElementById("fat").value;

    if (!date || !height || !weight || !muscle || !fat) {
        alert("모든 값을 입력해 주세요.");
        return;
    }
    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append("inbodyAt", date);
    formData.append("height", height);
    formData.append("weight", weight);
    formData.append("skeletalMuscleMass", muscle);
    formData.append("bodyFatMass", fat);
    xhr.onreadystatechange = () => {
        if (xhr.readyState !== XMLHttpRequest.DONE) {
            return;
        }
        if (xhr.status < 200 || xhr.status >= 300) {
            return;
        }
        const response = JSON.parse(xhr.responseText);
        switch (response.result) {
            case 'failure':
                break;
            case 'success':
                alert('인바디를 추가하였습니다.')
                // const weightEl = $analysis['weight'];
                // weightEl.style.width = `${weight * 1.2}%`;
                // weightEl.textContent = `${weight}kg`;
                //
                // const muscleEl = document.querySelector("div[name='skeletalMuscleMass']");
                // muscleEl.style.width = `${muscle * 1.2}%`;
                // muscleEl.textContent = `${muscle}kg`;
                //
                // const fatEl = document.querySelector("div[name='bodyFatMass']");
                // fatEl.style.width = `${fat * 1.2}%`;
                // fatEl.textContent = `${fat}kg`;
                //
                // const inbodyAtEl = document.querySelector("span[name='latestInbody']");
                // inbodyAtEl.textContent = `${date}`;
                break;
            default:
                alert('알 수 없는 이유로 인바디 정보를 추가하지 못하였습니다. 잠시 후 다시 시도해 주세요.');
        }
    };
    xhr.open("POST", '/inbody/info');
    xhr.send(formData);
})

$modifyInbodyButton.onclick = () => {
    showInbodyDialog();
}


$inbodyDialogForm['close'].addEventListener('click', () => $inbodyDialog.classList.remove('-visible'));

const showInbodyDialog = () => {
    $inbodyDialog.classList.add('-visible');
    const xhr = new XMLHttpRequest();
    xhr.onreadystatechange = () => {
        if (xhr.readyState !== XMLHttpRequest.DONE) {
            return;
        }
        if (xhr.status < 200 || xhr.status >= 300) {
            return;
        }
        const response = JSON.parse(xhr.responseText);
        $inbodyDialogForm.querySelectorAll(':scope > .first').forEach(first => first.remove());
        for (let inbody of response) {
            $inbodyDialogForm.insertAdjacentHTML('beforeend', `
                <div class="first">
                    <label class="label">측정일 <input class="input" type="date" name="dialogInbodyAt" required value="${inbody.inbodyAt}"></label>
                    <label class="label">신장(cm) <input class="input" type="number" name="dialogHeight" step="0.1" value="${inbody.height}"></label>
                    <label class="label">체중(kg) <input class="input" type="number" name="dialogWeight" step="0.1" value="${inbody.weight}"></label>
                    <label class="label">골격근량 <input class="input" type="number" name="dialogMuscle" step="0.1" value="${inbody.skeletalMuscleMass}"></label>
                    <label class="label">체지방량 <input class="input" type="number" name="dialogFat" step="0.1" value="${inbody.bodyFatMass}"></label>
                    <label class="label">
                        <button name="deleteInbodyButton" class="button -object-button --color-red" type="button">삭제</button>
                        <button name="modifyInbodyButton" class="button -object-button --color-gray" type="button">수정</button>
                    </label>
                </div>`);
        }
        $inbodyDialogForm.querySelectorAll(':scope > .first [name="deleteInbodyButton"]').forEach((button, index) => {
           button.addEventListener('click', () => {
               if (!confirm('정말로 삭제할까요? 삭제가 되면 내용을 복구할 수 없습니다.')) {
                   return;
               }
               const xhr = new XMLHttpRequest();
               const formData = new FormData();
               formData.append('inbodyAt', response[index].inbodyAt);
               xhr.onreadystatechange = () => {
                   if (xhr.readyState !== XMLHttpRequest.DONE) {
                       return;
                   }
                   if (xhr.status < 200 || xhr.status >= 300){
                       return;
                   }
                   const response = JSON.parse(xhr.responseText);
                   switch (response.result) {
                       case 'success':
                           showInbodyDialog();
                           break;
                       default:
                           alert('알 수 없는 이유로 삭제하지 못하였습니다. 잠시 후 다시 시도해 주세요.');
                   }
               };
               xhr.open('DELETE', '/inbody/log');
               xhr.send(formData);
           })
        });
        $inbodyDialogForm.querySelectorAll(':scope > .first [name="modifyInbodyButton"]').forEach((button, index) => {
            button.addEventListener('click', () => {
                if (!confirm('정말로 수정할까요? 수정 전 내용을 복구할 수 없습니다.')) {
                    return;
                }
                const divs = $inbodyDialogForm.querySelectorAll(':scope > .first');
                const div = divs[index];
                const inbodyAt = div.querySelector('[name=""]')
                const xhr = new XMLHttpRequest();
                const formData = new FormData();
                formData.append('originalInbodyAt', response[index].inbodyAt);
                formData.append('inbodyAt', div.querySelector('[name="dialogInbodyAt"]').value);
                formData.append('height', div.querySelector('[name="dialogHeight"]').value);
                formData.append('weight', div.querySelector('[name="dialogWeight"]').value);
                formData.append('skeletalMuscleMass', div.querySelector('[name="dialogMuscle"]').value);
                formData.append('bodyFatMass', div.querySelector('[name="dialogFat"]').value);
                xhr.onreadystatechange = () => {
                    if (xhr.readyState !== XMLHttpRequest.DONE) {
                        return;
                    }
                    if (xhr.status < 200 || xhr.status >= 300){
                        alert('!!')
                        return;
                    }
                    const response = JSON.parse(xhr.response);
                    switch (response.result) {
                        case 'success':
                            showInbodyDialog();
                            break;
                        default:
                            alert('알 수 없는 이유로 삭제하지 못하였습니다. 잠시 후 다시 시도해 주세요.');
                    }
                };
                xhr.open('PATCH', '/inbody/log');
                xhr.send(formData);
            });
        })
    };
    xhr.open('GET', '/inbody/log');
    xhr.send();

    // const $inbodyAt = document.getElementById('dialogInbodyAt');
    // const $height = document.getElementById('dialogHeight');
    // const $weight = document.getElementById('dialogWeight')
    // const $muscle = document.getElementById('dialogMuscle');
    // const $fat = document.getElementById('dialogFat');
    //
    // const xhr = new XMLHttpRequest();
    // const formData = new FormData();
    // formData.append(`inbodyAt`, $inbodyAt.value);
    // xhr.onreadystatechange = () => {
    //     if (xhr.readyState !== XMLHttpRequest.DONE) {
    //         return;
    //     }
    //     if (xhr.status < 200 || xhr.status >= 300){
    //         alert(`[${xhr.status}] 인바디 정보를 불러오지 못하였습니다. 잠시 후 다시 시도해 주세요.`);
    //         return;
    //     }
    //     const response = JSON.parse(xhr.responseText);
    //     $inbodyAt.value = response.inbodyAt;
    //     $height.value = response.height;
    //     $weight.value = response.weight;
    //     $muscle.value = response.skeletalMuscleMass;
    //     $fat.value = response.bodyFatMass;
    // };
    // xhr.open("POST", "/inbody/info");
    // xhr.send(formData);
}

(() => {
    const xhr = new XMLHttpRequest();
    xhr.onreadystatechange = () => {
        if (xhr.readyState !== XMLHttpRequest.DONE) {
            return;
        }
        if (xhr.status < 200 || xhr.status >= 300){
            alert('알 수 없는 이유로 삭제하지 못하였습니다. 잠시 후 다시 시도해 주세요.');
            return;
        }
        const weightGraph = document.getElementById('weightGraph');
        const muscleGraph = document.getElementById('muscleGraph');
        const fatGraph = document.getElementById('fatGraph');
        const logs = JSON.parse(xhr.responseText).slice(0, 5).reverse();
        const graphOption = {
            maintainAspectRatio: false,
            responsive: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                x: {
                    display: false,
                    border: {
                        display: false,
                    },
                    grid: {
                        display: false
                    }
                },
                y: {
                    beginAtZero: false,
                    display: false,
                    border: {
                        display: false,
                    },
                    grid: {
                        display: false
                    }
                }
            }
        };
        new Chart(weightGraph, {
            type: 'line',
            data: {
                labels: logs.map(log => log.inbodyAt),
                datasets: [{
                    label: '체중',
                    data: logs.map(log => log.weight),
                    borderWidth: 1
                }]
            },
            options: {...graphOption}
        });
        new Chart(muscleGraph, {
            type: 'line',
            data: {
                labels: logs.map(log => log.inbodyAt),
                datasets: [{
                    label: '골격근량',
                    data: logs.map(log => log.skeletalMuscleMass),
                    borderWidth: 1
                }]
            },
            options: {...graphOption}
        });
        new Chart(fatGraph, {
            type: 'line',
            data: {
                labels: logs.map(log => log.inbodyAt),
                datasets: [{
                    label: '체지방률',
                    data: logs.map(log => log.bodyFatMass),
                    borderWidth: 1
                }]
            },
            options: {
                ...graphOption,
                scales: {
                    x: {
                        display: true,
                        border: {
                            display: false,
                        },
                        grid: {
                            display: false
                        }
                    },
                    y: {
                        beginAtZero: false,
                        display: false,
                        border: {
                            display: false,
                        },
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    };
    xhr.open('GET', '/inbody/log');
    xhr.send();
})();


    const limitDecimal = (input) => {
    input.addEventListener('input', () => {
        const value = input.value;
        // 소수점 아래 1자리까지만 허용
        if (value.includes('.')) {
            const [intPart, decimalPart] = value.split('.');
            if (decimalPart.length > 1) {
                input.value = `${intPart}.${decimalPart.substring(0, 1)}`;
            }
        }
    });
};

    ['height', 'weight', 'muscle', 'fat'].forEach(id => {
    const input = document.getElementById(id);
    if (input) limitDecimal(input);
});