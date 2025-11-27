/**
 * Arquivo principal que inicializa a aplicação.
 * Responsável por orquestrar a inicialização de todos os módulos.
 */
document.addEventListener('DOMContentLoaded', function() {
    
    // --- 1. Inicialização dos Módulos ---
    
    // 1.1. Inicializa os manipuladores de formulário (adicionar/remover blocos, modal).
    // O módulo FormHandlers precisa ser carregado antes.
    if (typeof FormHandlers !== 'undefined' && FormHandlers.initializeFormHandlers) {
        FormHandlers.initializeFormHandlers();
    } else {
        console.error('ERRO: O módulo FormHandlers não foi carregado corretamente.');
    }
    
    // 1.2. Carrega dados salvos (A função loadFormData parece ser o correto, em vez de loadData).
    // O módulo DataStorage precisa ser carregado antes.
    if (typeof DataStorage !== 'undefined' && DataStorage.loadFormData) {
        DataStorage.loadFormData();
    } else {
        // Se loadFormData não existir, tenta a função loadData (presente na sua segunda versão)
        if (typeof DataStorage !== 'undefined' && DataStorage.loadData) {
            DataStorage.loadData();
        } else {
            console.error('ERRO: O módulo DataStorage não foi carregado corretamente.');
        }
    }
    
    // 1.3. Inicializa os listeners de atualização em tempo real (Etapa 1).
    // O módulo LiveUpdate precisa ser carregado depois de ResumeGenerator.
    if (typeof LiveUpdate !== 'undefined' && LiveUpdate.initializeLiveUpdateListeners) {
        LiveUpdate.initializeLiveUpdateListeners();
    } else {
        console.error('ERRO: O módulo LiveUpdate não foi carregado corretamente.');
    }
    
    // --- 2. Adicionar Eventos para Botões de Ação ---
    
    // Salvar
    const saveBtn = document.getElementById('saveBtn');
    if (saveBtn && typeof DataStorage !== 'undefined' && DataStorage.saveFormData) {
        saveBtn.addEventListener('click', DataStorage.saveFormData);
    }
    
    // Exportar para Word
    const exportWordBtn = document.getElementById('exportWordBtn');
    if (exportWordBtn && typeof ExportUtils !== 'undefined' && ExportUtils.exportToWord) {
        exportWordBtn.addEventListener('click', ExportUtils.exportToWord);
    }
    
    // --- 3. (PWA) Inicializa o Service Worker PWA ---
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            // Assume-se que o arquivo Service Worker gerado é sw.js
            navigator.serviceWorker.register('/sw.js') 
                .then(registration => {
                    console.log('PWA: Service Worker registrado com sucesso:', registration.scope);
                })
                .catch(error => {
                    console.error('PWA: Falha no registro do Service Worker:', error);
                });
        });
    }

    // --- 4. Notificação de Dados Carregados (Da sua primeira versão) ---
    if (localStorage.getItem('resumeData')) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = 'Dados carregados do armazenamento local';
        notification.style.cssText = `
            position: fixed; 
            bottom: 20px; 
            right: 20px; 
            background-color: #00B060; /* Usando o verde Esmeralda da sua paleta */
            color: white; 
            padding: 10px 20px; 
            border-radius: 4px; 
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
            z-index: 1000;
            opacity: 1;
            transition: opacity 0.5s;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.opacity = '0';
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 500);
        }, 3000);
    }
});