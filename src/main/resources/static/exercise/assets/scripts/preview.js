function previewUpdate() {
    document.getElementById('preview-date').textContent = document.getElementById('date').value || '';
    document.getElementById('preview-type').textContent = document.getElementById('type').selectedOptions[0]?.textContent || '';
    document.getElementById('preview-name').textContent = document.getElementById('exerciseName').value || '';
    document.getElementById('preview-time').textContent = document.getElementById('exerciseTime').value || '';
    document.getElementById('preview-detail').textContent = document.getElementById('detail').value || '';
    document.getElementById('preview-memo').textContent = document.getElementById('memo').value || '';
}

['date', 'type', 'exerciseName', 'exerciseTime', 'detail', 'memo'].forEach(id => {
    const el = document.getElementById(id);
    el.addEventListener('input', previewUpdate);
});