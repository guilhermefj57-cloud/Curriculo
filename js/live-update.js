// CORREÇÃO: Altere sua função initializeLiveUpdateListeners para usar 'input'
LiveUpdate.initializeLiveUpdateListeners = function() {
    const inputFields = document.querySelectorAll('#form-container input, #form-container textarea');
    const selectFields = document.querySelectorAll('#form-container select');

    // Escuta o evento 'input' para campos de texto (atualização a cada tecla)
    inputFields.forEach(field => {
        field.addEventListener('input', LiveUpdate.updateResume);
    });

    // Escuta o evento 'change' para seletores e checkboxes (atualização ao mudar a opção)
    selectFields.forEach(field => {
        field.addEventListener('change', LiveUpdate.updateResume);
    });
};