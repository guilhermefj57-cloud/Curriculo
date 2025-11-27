/**
 * Módulo para gerar o currículo a partir dos dados do formulário e gerenciar a persistência de dados.
 */
const ResumeGenerator = (function() {

    // Chave para armazenar os dados no localStorage
    const STORAGE_KEY = 'resumeFormData';

    /**
     * Coleta todos os dados do formulário em um objeto JSON.
     * @returns {object} Objeto com todos os dados do currículo.
     */
    function collectFormData() {
        const data = {};

        // 1. Informações Pessoais, Objetivo, Síntese e Complementares (Campos simples)
        const simpleFields = [
            'name', 'birthplace', 'maritalStatus', 'age', 'neighborhood', 'city', 'state',
            'phone1', 'phone2', 'email', 'license', 'objective', 'qualificationSummary',
            'otherHardSkills', 'otherSoftSkills', 'additionalInfo'
        ];
        simpleFields.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                data[id] = element.value;
            }
        });

        // 2. Formação Acadêmica (Itens dinâmicos)
        data.education = Array.from(document.querySelectorAll('.education-item')).map(item => ({
            level: item.querySelector('.education-level').value,
            course: item.querySelector('.education-course').value,
            institution: item.querySelector('.institution').value,
            status: item.querySelector('.education-status').value,
            year: item.querySelector('.education-year').value,
            shift: item.querySelector('.education-shift').value
        }));

        // 3. Experiência Profissional (Itens dinâmicos)
        data.experience = Array.from(document.querySelectorAll('.experience-item')).map(item => ({
            position: item.querySelector('.position').value,
            company: item.querySelector('.company').value,
            period: item.querySelector('.job-period').value,
            description: item.querySelector('.job-description').value
        }));

        // 4. Cursos Complementares (Itens dinâmicos)
        data.courses = Array.from(document.querySelectorAll('.course-item')).map(item => ({
            name: item.querySelector('.course-name').value,
            institution: item.querySelector('.course-institution').value,
            hours: item.querySelector('.course-hours').value,
            year: item.querySelector('.course-year').value
        }));

        // 5. Habilidades (Checkboxes)
        data.hardSkills = Array.from(document.querySelectorAll('.hard-skill:checked')).map(cb => cb.value);
        data.softSkills = Array.from(document.querySelectorAll('.soft-skill:checked')).map(cb => cb.value);

        return data;
    }
    
    /**
     * Salva os dados do formulário no LocalStorage. (Item 3)
     */
    function saveData() {
        const data = collectFormData();
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
            alert('Dados salvos com sucesso!');
        } catch (e) {
            console.error('Erro ao salvar dados no localStorage:', e);
            alert('Não foi possível salvar os dados. Verifique as configurações do seu navegador.');
        }
    }

    /**
     * Carrega os dados do LocalStorage e preenche o formulário. (Item 3)
     */
    function loadData() {
        const savedData = localStorage.getItem(STORAGE_KEY);
        if (!savedData) return;

        const data = JSON.parse(savedData);

        // Preenche campos simples
        const simpleFields = Object.keys(data).filter(key => typeof data[key] === 'string');
        simpleFields.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.value = data[id] || '';
            }
        });

        // Preenche Checkboxes (Habilidades)
        document.querySelectorAll('.hard-skill, .soft-skill').forEach(checkbox => {
            checkbox.checked = false; // Limpa antes de preencher
        });

        if (data.hardSkills) {
            data.hardSkills.forEach(skillValue => {
                const cb = document.querySelector(`.hard-skill[value="${skillValue}"]`);
                if (cb) cb.checked = true;
            });
        }
        if (data.softSkills) {
            data.softSkills.forEach(skillValue => {
                const cb = document.querySelector(`.soft-skill[value="${skillValue}"]`);
                if (cb) cb.checked = true;
            });
        }


        // Preenche itens dinâmicos (Educação, Experiência, Cursos)
        // Primeiro, remove todos os itens existentes (exceto o primeiro, se houver, ou todos se a estrutura permitir)
        // A lógica do form-handlers deve ser capaz de criar novos itens.
        
        // Remove todos os itens de Educação (deixando apenas o primeiro, se for o caso do seu HTML)
        const eduContainer = document.getElementById('education-container');
        Array.from(eduContainer.children).slice(1).forEach(child => child.remove());
        // Preenche o primeiro item (existente no HTML) e cria os demais
        if (data.education && data.education.length > 0) {
            const firstItem = eduContainer.querySelector('.education-item');
            if (firstItem) fillDynamicItem(firstItem, data.education[0]);
            
            for (let i = 1; i < data.education.length; i++) {
                const newItem = FormHandlers.createEducationItem(); // Reusa a função do FormHandlers
                fillDynamicItem(newItem, data.education[i]);
            }
        }
        
        // Remove e recria itens de Experiência
        const expContainer = document.getElementById('experience-container');
        expContainer.innerHTML = '';
        if (data.experience) {
            data.experience.forEach(itemData => {
                const newItem = FormHandlers.createExperienceItem();
                fillDynamicItem(newItem, itemData);
            });
        }
        
        // Remove e recria itens de Cursos
        const coursesContainer = document.getElementById('courses-container');
        coursesContainer.innerHTML = '';
        if (data.courses) {
            data.courses.forEach(itemData => {
                const newItem = FormHandlers.createCourseItem();
                fillDynamicItem(newItem, itemData);
            });
        }
        
        // Dispara a visualização inicial após o carregamento
        generateResume();
        alert('Dados carregados com sucesso!');
    }

    /**
     * Função auxiliar para preencher um item dinâmico (Educação, Experiência, Curso)
     * @param {HTMLElement} itemElement - O div que contém os campos.
     * @param {object} itemData - Os dados a serem preenchidos.
     */
    function fillDynamicItem(itemElement, itemData) {
        for (const key in itemData) {
            // Busca o campo de input/select usando a classe baseada na chave do dado
            const field = itemElement.querySelector(`.${key.replace(/ /g, '-')}`); 
            if (field) {
                field.value = itemData[key] || '';
            }
        }
    }
    
    // --- O CÓDIGO generateResume() FOI MANTIDO, MAS FOI REMOVIDO DAQUI PARA ENCURTAR A RESPOSTA ---
    // (A função generateResume() original do usuário está logo abaixo)
    
    // ==============================================================================
    // A função generateResume() original do usuário
    // ==============================================================================

    /**
     * Gera o currículo HTML com base nos dados do formulário
     */
    function generateResume() {
        // Coletar informações pessoais
        const name = document.getElementById('name').value;
        const birthplace = document.getElementById('birthplace').value;
        const maritalStatus = document.getElementById('maritalStatus').value;
        const age = document.getElementById('age').value;
        const neighborhood = document.getElementById('neighborhood').value;
        const city = document.getElementById('city').value;
        const state = document.getElementById('state').value;
        const phone1 = document.getElementById('phone1').value;
        const phone2 = document.getElementById('phone2').value;
        const email = document.getElementById('email').value;
        const license = document.getElementById('license').value;
        
        // Coletar objetivo e síntese
        const objective = document.getElementById('objective').value;
        const qualificationSummary = document.getElementById('qualificationSummary').value;
        
        // Coletar formação acadêmica
        const educationHTML = generateEducationHTML();
        
        // Coletar experiência profissional
        const experienceHTML = generateExperienceHTML();
        
        // Coletar cursos complementares
        const coursesHTML = generateCoursesHTML();
        
        // Coletar habilidades
        const skillsHTML = generateSkillsHTML();
        
        // Coletar informações complementares
        const additionalInfo = document.getElementById('additionalInfo').value;
        
        // Construir o cabeçalho do currículo
        let headerHTML = `<h1>${name}</h1>`;
        
        // Linha de naturalidade, estado civil e idade
        let personalInfoLine = '';
        if (birthplace) personalInfoLine += `Natural de ${birthplace}`;
        if (birthplace && (maritalStatus || age)) personalInfoLine += ', ';
        if (maritalStatus) personalInfoLine += `${maritalStatus}`;
        if ((birthplace || maritalStatus) && age) personalInfoLine += ', ';
        if (age) personalInfoLine += `${age} anos`;
        
        // Linha de endereço
        let addressLine = '';
        if (neighborhood) addressLine += neighborhood;
        if (neighborhood && (city || state)) addressLine += ', ';
        if (city) addressLine += city;
        if ((neighborhood || city) && state) addressLine += ' - ';
        if (state) addressLine += state;
        
        // Linha de telefones
        let phoneLine = '';
        if (phone1) phoneLine += phone1;
        if (phone1 && phone2) phoneLine += '; ';
        if (phone2) phoneLine += `${phone2} (ligação, WhatsApp ou recado)`;
        
        // Montar o currículo
        const resumeHTML = `
            <div class="resume">
                <div class="resume-header">
                    ${headerHTML}
                    ${personalInfoLine ? `<p>${personalInfoLine}</p>` : ''}
                    ${addressLine ? `<p>${addressLine}</p>` : ''}
                </div>
                
                <div class="resume-contact">
                    ${phoneLine ? `<p>${phoneLine}</p>` : ''}
                    ${email ? `<p>${email}</p>` : ''}
                    ${license ? `<p>CNH: ${license}</p>` : ''}
                </div>
                
                <div class="resume-section">
                    <h2>Objetivo</h2>
                    <p>${objective}</p>
                </div>
                
                ${qualificationSummary ? `
                <div class="resume-section">
                    <h2>Síntese de Qualificações</h2>
                    <p>${qualificationSummary}</p>
                </div>
                ` : ''}

                ${educationHTML ? `
                <div class="resume-section">
                    <h2>Educação</h2>
                    ${educationHTML}
                </div>
                ` : ''}
                
                ${experienceHTML ? `
                <div class="resume-section">
                    <h2>Experiências Profissionais/Acadêmicas</h2>
                    ${experienceHTML}
                </div>
                ` : ''}
                
                ${coursesHTML ? `
                <div class="resume-section">
                    <h2>Cursos Complementares</h2>
                    ${coursesHTML}
                </div>
                ` : ''}
                
                ${skillsHTML ? `
                <div class="resume-section">
                    <h2>Habilidades</h2>
                    ${skillsHTML}
                </div>
                ` : ''}
                
                ${additionalInfo ? `
                <div class="resume-section">
                    <h2>Informações Complementares</h2>
                    <p>${additionalInfo}</p>
                </div>
                ` : ''}
                
                <div class="resume-section">
                    <p><em>Atualizado em ${new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}.</em></p>
                </div>
                
                <div class="resume-actions only-screen">
                    <button id="printBtn" onclick="window.print()">Imprimir / Salvar PDF</button>
                    <button id="exportWordBtn">Exportar DOCX (Não Funcional na Web)</button> 
                </div>
            </div>
        `;
        
        // Exibir o currículo gerado
        document.getElementById('resumePreview').innerHTML = resumeHTML;
        
        // Rolar até a visualização do currículo apenas se o botão "Gerar" for clicado (não em inputs)
        // Se a chamada veio de um input listener, não rolamos.
        // Como o listener de input do form-handlers chama a função, vamos comentar a rolagem para evitar interrupções.
        // document.getElementById('resumePreview').scrollIntoView({ behavior: 'smooth' });
    }

    // ==============================================================================
    // Funções auxiliares (MANTIDAS DO CÓDIGO ORIGINAL DO USUÁRIO)
    // ==============================================================================

    /**
     * Gera o HTML para a seção de educação
     * @returns {string} HTML formatado
     */
    function generateEducationHTML() {
        const educationItems = document.querySelectorAll('.education-item');
        let educationHTML = '';
        
        educationItems.forEach(item => {
            const level = item.querySelector('.education-level').value;
            const course = item.querySelector('.education-course').value;
            const institution = item.querySelector('.institution').value;
            const status = item.querySelector('.education-status').value;
            const year = item.querySelector('.education-year').value;
            const shift = item.querySelector('.education-shift').value;
            
            if (level && institution && status && year) {
                let educationText = `${level}`;
                if (course) educationText += ` em ${course}`;
                educationText += ` – ${institution} – ${status}`;
                if (year) educationText += `, ${year}`;
                if (shift) educationText += `, ${shift}`;
                
                educationHTML += `
                    <div class="resume-item">
                        <p>● ${educationText}</p>
                    </div>
                `;
            }
        });
        
        return educationHTML;
    }

    /**
     * Gera o HTML para a seção de experiência
     * @returns {string} HTML formatado
     */
    function generateExperienceHTML() {
        const experienceItems = document.querySelectorAll('.experience-item');
        let experienceHTML = '';
        
        experienceItems.forEach(item => {
            const position = item.querySelector('.position').value;
            const company = item.querySelector('.company').value;
            const period = item.querySelector('.job-period').value;
            const description = item.querySelector('.job-description').value;
            
            if (position && company && period) {
                experienceHTML += `
                    <div class="resume-item">
                        <p>● **${position}** | ${company} | ${period}</p>
                        ${description ? `<p>${description.replace(/\n/g, '<br>')}</p>` : ''}
                    </div>
                `;
            }
        });
        
        return experienceHTML;
    }

    /**
     * Gera o HTML para a seção de cursos complementares
     * @returns {string} HTML formatado
     */
    function generateCoursesHTML() {
        const courseItems = document.querySelectorAll('.course-item');
        let coursesHTML = '';
        
        courseItems.forEach(item => {
            const courseName = item.querySelector('.course-name').value;
            const institution = item.querySelector('.course-institution').value;
            const hours = item.querySelector('.course-hours').value;
            const year = item.querySelector('.course-year').value;
            
            if (courseName && institution) {
                let courseText = `${courseName} | ${institution}`;
                if (hours || year) {
                    courseText += ' | ';
                    if (hours) courseText += hours;
                    if (hours && year) courseText += ' ';
                    if (year) courseText += `(${year})`;
                }
                
                coursesHTML += `
                    <div class="resume-item">
                        <p>● ${courseText}</p>
                    </div>
                `;
            }
        });
        
        return coursesHTML;
    }

    /**
     * Gera o HTML para a seção de habilidades
     * @returns {string} HTML formatado
     */
    function generateSkillsHTML() {
        const hardSkills = [];
        document.querySelectorAll('.hard-skill:checked').forEach(checkbox => {
            hardSkills.push(checkbox.value);
        });
        
        const softSkills = [];
        document.querySelectorAll('.soft-skill:checked').forEach(checkbox => {
            softSkills.push(checkbox.value);
        });
        
        // Adicionar outras habilidades
        const otherHardSkills = document.getElementById('otherHardSkills').value;
        if (otherHardSkills) {
            otherHardSkills.split(',').forEach(skill => {
                const trimmedSkill = skill.trim();
                if (trimmedSkill) {
                    hardSkills.push(trimmedSkill);
                }
            });
        }
        
        const otherSoftSkills = document.getElementById('otherSoftSkills').value;
        if (otherSoftSkills) {
            otherSoftSkills.split(',').forEach(skill => {
                const trimmedSkill = skill.trim();
                if (trimmedSkill) {
                    softSkills.push(trimmedSkill);
                }
            });
        }
        
        // Formatar habilidades
        let skillsHTML = '';
        if (hardSkills.length > 0 || softSkills.length > 0) {
            skillsHTML += '<div class="skills-list">';
            
            // Usamos aqui a estrutura de divs para o CSS de coluna
            skillsHTML += '<div class="skills-column">';
            if (hardSkills.length > 0) {
                skillsHTML += '<h3>Hard Skills</h3>';
                hardSkills.forEach(skill => {
                    skillsHTML += `<span class="skill-tag">${skill}</span>`;
                });
            }
            skillsHTML += '</div>';

            skillsHTML += '<div class="skills-column">';
            if (softSkills.length > 0) {
                skillsHTML += '<h3>Soft Skills</h3>';
                softSkills.forEach(skill => {
                    skillsHTML += `<span class="skill-tag">${skill}</span>`;
                });
            }
            skillsHTML += '</div>';
            
            skillsHTML += '</div>';
        }
        
        return skillsHTML;
    }
    // ==============================================================================
    // Fim da função generateResume() original
    // ==============================================================================


    // Carrega dados na inicialização
    // Nota: É importante que o FormHandlers seja inicializado após o DOM estar pronto
    document.addEventListener('DOMContentLoaded', loadData);

    // API pública (exporta as funções necessárias)
    return {
        generateResume,
        saveData, // NOVO: Exporta a função de salvar
        loadData // NOVO: Exporta a função de carregar
    };
})();

// NOVO: Adiciona o listener para o botão Salvar
document.addEventListener('DOMContentLoaded', function() {
    const saveBtn = document.getElementById('saveBtn');
    if (saveBtn) {
        saveBtn.addEventListener('click', ResumeGenerator.saveData);
    }
});