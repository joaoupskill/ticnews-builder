// Utilitário para desenhar uma grelha 3x3 de imagens num canvas
async function drawImageGrid(canvasId, imagePaths) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const gridRows = 3, gridCols = 3;
    const cellW = canvas.width / gridCols;
    const cellH = canvas.height / gridRows;
    // Carregar todas as imagens primeiro
    const imgs = await Promise.all(imagePaths.map(src => {
        return new Promise((resolve, reject) => {
            const img = new window.Image();
            img.src = src;
            img.onload = () => resolve(img);
            img.onerror = reject;
        });
    }));
    // Agora desenhar na ordem correta, com crop (object-fit: cover) e sem sobreposição
    for (let i = 0; i < 9; i++) {
        const img = imgs[i];
        const cellX = (i % 3) * cellW;
        const cellY = Math.floor(i / 3) * cellH;
        ctx.save();
        ctx.beginPath();
        ctx.rect(cellX, cellY, cellW, cellH);
        ctx.clip();
        // Cálculo para object-fit: cover
        const scale = Math.max(cellW / img.width, cellH / img.height);
        const drawW = img.width * scale;
        const drawH = img.height * scale;
        const offsetX = cellX + (cellW - drawW) / 2;
        const offsetY = cellY + (cellH - drawH) / 2;
        ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
        ctx.restore();
    }
}

// Inicializar as grelhas de imagens na aba Gerador
function initGeneratorGrids() {
    // Caminhos relativos para as imagens (ordenadas 1-9)
    const cadentroImgs = [
        'imagens/cadentro/1.jpg',
        'imagens/cadentro/2.jpg',
        'imagens/cadentro/3.jpg',
        'imagens/cadentro/4.jpg',
        'imagens/cadentro/5.jpg',
        'imagens/cadentro/6.jpg',
        'imagens/cadentro/7.jpg',
        'imagens/cadentro/8.jpg',
        'imagens/cadentro/9.jpg',
    ];
    const laforaImgs = [
        'imagens/lafora/1.jpg',
        'imagens/lafora/2.jpg',
        'imagens/lafora/3.jpg',
        'imagens/lafora/4.jpg',
        'imagens/lafora/5.jpg',
        'imagens/lafora/6.jpg',
        'imagens/lafora/7.jpg',
        'imagens/lafora/8.jpg',
        'imagens/lafora/9.jpg',
    ];
    // Só desenhar quando a aba for ativada
    const generatorTabBtn = document.querySelector('.tab-button[data-tab="generator"]');
    if (generatorTabBtn) {
        generatorTabBtn.addEventListener('click', () => {
            setTimeout(() => {
                drawImageGrid('cadentro-canvas', cadentroImgs);
                drawImageGrid('lafora-canvas', laforaImgs);
            }, 100); // pequeno delay para garantir que canvases estão visíveis
        });
    }
}
// Função para criar uma nova linha de notícia
function createNewsRow(container, values = { title: '', link: '' }) {
    const tr = document.createElement('tr');
    tr.className = 'news-item';
    tr.draggable = true;
    tr.innerHTML = `
        <td class="drag-handle">☰</td>
        <td>
            <textarea class="news-input" placeholder="Título da notícia...">${values.title}</textarea>
        </td>
        <td>
            <textarea class="news-input" placeholder="Link da notícia...">${values.link}</textarea>
        </td>
        <td class="delete-cell">
            <button class="delete-news">×</button>
        </td>
    `;

    // Adicionar eventos de drag and drop
    tr.addEventListener('dragstart', () => {
        container.draggedItem = tr;
        setTimeout(() => tr.classList.add('dragging'), 0);
    });

    tr.addEventListener('dragend', () => {
        container.draggedItem = null;
        tr.classList.remove('dragging');
    });

    return tr;
}

// Função para obter as datas da semana
function getWeekDates() {
    const today = new Date();
    const currentDay = today.getDay();
    const monday = new Date(today);
    monday.setDate(today.getDate() - currentDay + 1);
    
    const friday = new Date(monday);
    friday.setDate(monday.getDate() + 4);
    
    // TODO: Adicionar verificação de feriados em Lisboa
    // Por enquanto, retorna sempre sexta-feira
    return {
        monday: monday,
        friday: friday
    };
}

    // Função para formatar a data
function formatDates(monday, friday) {
    const months = [
        'jan', 'fev', 'mar', 'abr', 'mai', 'jun',
        'jul', 'ago', 'set', 'out', 'nov', 'dez'
    ];
    
    // Usar span editável para o número
    let dateString = `TICNEWS <span id="edition-number" class="editable-number" contenteditable="true">000</span> | `;
    
    // Adiciona o primeiro dia
    dateString += monday.getDate();
    
    // Se os meses são diferentes, adiciona o mês do primeiro dia
    if (monday.getMonth() !== friday.getMonth()) {
        dateString += ` ${months[monday.getMonth()]}`;
    }
    
    // Adiciona o ano do primeiro dia se os anos forem diferentes
    if (monday.getFullYear() !== friday.getFullYear()) {
        dateString += ` ${monday.getFullYear()}`;
    }
    
    dateString += " a ";
    
    // Adiciona o segundo dia
    dateString += friday.getDate();
    
    // Sempre adiciona o mês do segundo dia
    dateString += ` ${months[friday.getMonth()]}`;
    
    // Sempre adiciona o ano do segundo dia
    dateString += ` ${friday.getFullYear()}`;
    
    return dateString;
}

// Atualizar o cabeçalho
function updateHeader() {
    const dates = getWeekDates();
    const headerElement = document.getElementById('header-info');
    headerElement.innerHTML = formatDates(dates.monday, dates.friday);
    
    // Setup editable number behavior
    const numberElement = document.getElementById('edition-number');
    if (numberElement) {
        // Prevent non-numeric input
        numberElement.addEventListener('keypress', (e) => {
            if (!/[0-9]/.test(e.key) && e.key !== 'Enter') {
                e.preventDefault();
            }
            if (e.key === 'Enter') {
                e.preventDefault();
                numberElement.blur();
            }
        });

        // Format on blur
        numberElement.addEventListener('blur', () => {
            let value = numberElement.textContent.replace(/\D/g, '');
            // Ensure it's exactly 3 digits
            value = value.padStart(3, '0');
            if (value.length > 3) value = value.slice(-3);
            numberElement.textContent = value;
        });

        // Select all on focus
        numberElement.addEventListener('focus', () => {
            const selection = window.getSelection();
            const range = document.createRange();
            range.selectNodeContents(numberElement);
            selection.removeAllRanges();
            selection.addRange(range);
        });
    }
}

// Gerenciar as abas
function initTabs() {
    // Select only the navigation buttons in the top tabs bar so internal buttons
    // (like 'Gerar código') that may share classes won't trigger tab changes.
    const tabButtons = document.querySelectorAll('.tabs-left .tab-button');
    const tabContents = document.querySelectorAll('.tab-content');
    
    function setActiveTab(tabId) {
        // Atualizar botões
        tabButtons.forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-tab') === tabId);
        });
        
        // Atualizar conteúdo
        tabContents.forEach(content => {
            content.classList.toggle('active', content.id === tabId);
        });
    }
    
    // Usar 'inside' como padrão
    setActiveTab('inside');
    
    // Adicionar event listeners
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const tabId = button.getAttribute('data-tab');
            setActiveTab(tabId);
        });
    });
}

// Gerenciar notícias

// Função auxiliar para drag and drop (global)
function getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll('.news-item:not(.dragging)')];

    const closest = draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;

        if (offset < 0 && offset > closest.offset) {
            return { offset: offset, element: child };
        } else {
            return closest;
        }
    }, { offset: Number.NEGATIVE_INFINITY });

    return closest.element;
}

// Gerenciar notícias
function initNewsManager(containerId, addButtonId, countDisplayId) {
    const container = document.getElementById(containerId);
    const addButton = document.getElementById(addButtonId);
    const countDisplay = document.getElementById(countDisplayId);
    
    container.draggedItem = null;  // Adicionar propriedade ao container

    function updateCount() {
        const count = container.querySelectorAll('.news-item').length;
        countDisplay.textContent = `${count} ${count === 1 ? 'notícia' : 'notícias'}`;
        addButton.disabled = count >= 50;
    }

    // Adicionar nova notícia
    addButton.addEventListener('click', () => {
        if (container.children.length < 50) {
            const row = createNewsRow(container);
            container.appendChild(row);
            updateCount();
            console.log("Notícia adicionado. Nr. notícias:" + container.children.length)
        }
    });

    // Remover notícia
    container.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-news')) {
            const row = e.target.closest('tr');
            if (container.children.length > 1) {
                row.remove();
                updateCount();
                console.log("Notícia removida. Nr. notícias:" + container.children.length)
            }
        }
    });

    // Drag and drop
    container.addEventListener('dragover', (e) => {
        e.preventDefault();
        const afterElement = getDragAfterElement(container, e.clientY);
        const draggable = container.draggedItem;
        if (draggable) {
            if (afterElement) {
                container.insertBefore(draggable, afterElement);
            } else {
                container.appendChild(draggable);
            }
        }
    });

    // Helper to attach listeners to existing rows
    function attachRowListeners(row) {
        // ensure draggable
        row.draggable = true;

        row.addEventListener('dragstart', () => {
            container.draggedItem = row;
            setTimeout(() => row.classList.add('dragging'), 0);
        });

        row.addEventListener('dragend', () => {
            container.draggedItem = null;
            row.classList.remove('dragging');
        });
    }

    // Attach listeners to any existing static rows (from HTML)
    container.querySelectorAll('.news-item').forEach(row => attachRowListeners(row));

    // Inicializar
    if (container.children.length === 0) {
        container.appendChild(createNewsRow(container));
    }
    updateCount();
}

// Gerenciar botões de gerar código
function initGenerateButton(buttonId, sectionId) {
    const generateButton = document.getElementById(buttonId);
    const generatedSection = document.getElementById(sectionId);
    
    if (generateButton && generatedSection) {
        generateButton.addEventListener('click', () => {
            generatedSection.style.display = 'block';
            numberOfGenerations();
        });
    }
}

// Contar número de gerações
var generatedNumber = 0;
function numberOfGenerations(){
    generatedNumber++;
    if (generatedNumber != 1){
        console.log("Código gerado " + generatedNumber + " vezes.");
    } else{
        console.log("Código gerado " + generatedNumber + " vez.");
    }
}
    

// Build the template for inside section
function buildInsideTemplate(insideText, newsItemsHtml) {
    return `<style type="text/css">.e2ma-template table#txt-tbl {
    width: 100% !important;
    max-width: 750px !important
    }
.e2ma-template td#txt-col p {
    font-family: Montserrat, Lato, Myriad Pro, Helvetica, Arial, sans-serif !important;
    font-size: 15px !important;
    line-height: 1.4em !important;
    text-align: justify !important;
    text-justify: inter-word;
    color: #000 !important
    }
.e2ma-template td#SaibaMaistd {
    font-family: Montserrat, Lato, Myriad Pro, Helvetica, Arial, sans-serif !important;
    font-size: 14px !important;
    line-height: 1em !important;
    text-align: left !important;
    color: #1b1464 !important;
    max-width: 211px !important;
    vertical-align: top !important
    }
.e2ma-template td#SaibaMaistd a {
    font-family: Montserrat, Lato, Myriad Pro, Helvetica, Arial, sans-serif !important;
    font-size: 11px !important;
    font-weight: 600 !important;
    line-height: 1em !important;
    text-decoration: underline !important;
    color: #093542 !important;
    text-align: left !important;
    margin-bottom: 5px !important
    }</style>
<table border="0" cellpadding="0" cellspacing="0" id="txt-tbl" style="border-spacing: 0px; max-width:750px; width:100%;" width="100%">
<tr>
<!-- Spacer Column (2%) -->
<td style="max-width:16px;" width="2%"></td>
<!-- Text Column (60%) -->
<td id="txt-col2" style="max-width: 500px; vertical-align: top;" valign="top" width="63%">
<p id="texto-cadentro" style="font-size: 13px !important; line-height: 1.4em !important; color: #000;">
        ${insideText}

      </p>
</td>
<!-- Spacer Column (3%) -->
<td style="max-width: 20px;" width="3%"></td>
<!-- "Saiba Mais" Column (36%) -->
<td id="SaibaMaistd" style="max-width: 211px;" valign="top" width="32%">
<table border="0" cellpadding="0" cellspacing="0" style="border-collapse: collapse; border-spacing: 0;" width="100%">
<a href="https://www.apdc.pt/noticias/atualidade-nacional/" target="_blank"><img alt="Saiba mais!" src="https://emma-assets.s3.amazonaws.com/m7xbb/77bc7f12de687ef3157b7a969dac2667/banner_saiba_mais_cima.png" style="display: block; border: 0; line-height: 0; font-size: 0; mso-line-height-rule: exactly;" width="211"/></a>
<tr>
<td id="SaibaMaistda" style="padding: 25px 25px 0 25px; background-color: #DDFC02;">
<!-- Começa Noticias -->
${newsItemsHtml}
<!-- Acaba Noticias -->
</td>
</tr>
<tr style="line-height: 0; font-size: 0;">
<td style="padding: 0; line-height: 0; font-size: 0;">
<img alt="" max-width="191px" src="https://emma-assets.s3.amazonaws.com/m7xbb/b90957ceac5d62f6d136b76934ab328a/banner_saiba_mais_baixo.png" style="display: block; border: 0;" width="100%"/>
</td>
</tr>
</table>
</td>
</tr>
</table>`;
}

// Build the template for outside section
function buildOutsideTemplate(outsideText, newsItemsHtml) {
    return `<style type="text/css">.e2ma-template table#txt-tbl {
    width: 100% !important;
    max-width: 750px !important
    }
.e2ma-template td#txt-col p {
    font-family: Montserrat, Lato, Myriad Pro, Helvetica, Arial, sans-serif !important;
    font-size: 14px !important;
    line-height: 1.4em !important;
    text-align: justify !important;
    text-justify: inter-word;
    color: #000 !important
    }
.e2ma-template td#SaibaMaistd2 {
    font-family: Montserrat, Lato, Myriad Pro, Helvetica, Arial, sans-serif !important;
    font-size: 14px !important;
    line-height: 1em !important;
    text-align: left !important;
    color: #1b1464 !important;
    max-width: 211px !important;
    vertical-align: top !important
    }
.e2ma-template td#SaibaMaistd2 a {
    font-family: Montserrat, Lato, Myriad Pro, Helvetica, Arial, sans-serif !important;
    font-size: 11px !important;
    font-weight: 600 !important;
    line-height: 1em !important;
    text-decoration: underline !important;
    color: #093542 !important;
    text-align: left !important;
    margin-bottom: 5px !important
    }</style>
<table id="txt-tbl2" style="border-spacing: 0px">
<tbody>
<tr>
<!-- Coluna 2% -->
<td style="max-width:16px;" width="2%"></td>
<!-- Texto 60% -->
<td id="txt-col2" style="max-width:560px ; vertical-align: top;" valign="top" width="60%">
<p id="texto-lafora" style="font-size: 13px !important; line-height: 1.4em !important; color: #000;">
    ${outsideText}
    
                </p>
</td>
<!-- Spacer Column (3%) -->
<td style="max-width: 20px;" width="3%"></td>
<!-- "Saiba Mais" Column (36%) -->
<td id="SaibaMaistd2" style="max-width: 211px;" valign="top" width="32%">
<table border="0" cellpadding="0" cellspacing="0" style="border-collapse: collapse; border-spacing: 0;" width="100%">
<a href="https://www.apdc.pt/noticias/atualidade-internacional/" target="_blank"><img alt="Saiba mais!" src="https://emma-assets.s3.amazonaws.com/m7xbb/77bc7f12de687ef3157b7a969dac2667/banner_saiba_mais_cima.png" style="display: block; border: 0; line-height: 0; font-size: 0; mso-line-height-rule: exactly;" width="211"/></a>
<tr>
<td id="SaibaMaistda2" style="padding: 25px 25px 0 25px; background-color: #DDFC02;">
<!-- Começa Noticias -->
${newsItemsHtml}
<!-- Acaba Noticias -->
</td></tr>
<tr><td style="padding: 0px!important;"><img max-width="191px" src="https://emma-assets.s3.amazonaws.com/m7xbb/b90957ceac5d62f6d136b76934ab328a/banner_saiba_mais_baixo.png" width="100%"/></td></tr>
</table></td></tr></tbody>
</table>`;
}


// Inicializar os botões de cópia
function initCopyButtons() {
    document.querySelectorAll('.copy-button').forEach(button => {
        button.addEventListener('click', async () => {
            // Encontra a textarea mais próxima dentro da mesma section
            const section = button.closest('.generated-section');
            const textarea = section.querySelector('textarea');
            
            try {
                // Copia o texto
                await navigator.clipboard.writeText(textarea.value);
                
                // Feedback visual
                button.classList.add('copied');
                
                // Remove o feedback após 2 segundos
                setTimeout(() => {
                    button.classList.remove('copied');
                }, 2000);
            } catch (err) {
                console.error('Erro ao copiar:', err);
                // Fallback para o método mais antigo
                textarea.select();
                document.execCommand('copy');
            }
        });
    });
}

// Inicializar a aplicação
// Inicializar os botões de cópia
function initCopyButtons() {
    document.querySelectorAll('.copy-button').forEach(button => {
        button.addEventListener('click', async () => {
            // Encontra a textarea mais próxima dentro da mesma section
            const section = button.closest('.generated-section');
            const textarea = section.querySelector('textarea');
            
            try {
                // Copia o texto
                await navigator.clipboard.writeText(textarea.value);
                
                // Feedback visual
                button.classList.add('copied');
                
                // Remove o feedback após 2 segundos
                setTimeout(() => {
                    button.classList.remove('copied');
                }, 2000);
            } catch (err) {
                console.error('Erro ao copiar:', err);
                // Fallback para o método mais antigo
                textarea.select();
                document.execCommand('copy');
            }
        });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    // Adicionar aviso de reload
    window.onbeforeunload = function() {
        return "Tem certeza que deseja recarregar a página? Você perderá todo o progresso.";
    };
    
    // Inicializar cabeçalho e abas
    updateHeader();
    initTabs();
    
    // Inicializar cada seção
    ['inside', 'outside'].forEach(sectionId => {
        // Inicializar gerenciador de notícias
        const newsContainerId = sectionId === 'outside' ? 'news-container-outside' : 'news-container';
        const addButtonId = sectionId === 'outside' ? 'add-news-outside' : 'add-news';
        const countDisplayId = sectionId === 'outside' ? 'news-count-outside' : 'news-count';
        
        initNewsManager(newsContainerId, addButtonId, countDisplayId);
        
        // Inicializar botão de gerar código
        const buttonId = sectionId === 'outside' ? 'generate-button-outside' : 'generate-button';
        const generatedSectionId = `generatedcode-${sectionId}`;
        initGenerateButton(buttonId, generatedSectionId);
    });

    // Handle generate buttons for both inside and outside sections
    const insideGenerate = document.getElementById('generate-button');
    const outsideGenerate = document.getElementById('generate-button-outside');

    // Inside section generation
    if (insideGenerate) {
        insideGenerate.addEventListener('click', () => {
            const insideText = (document.getElementById('inside-text') || {}).value || '';

            // collect news from the inside container in the exact DOM order
            const newsContainer = document.getElementById('news-container');
            const newsRows = newsContainer ? Array.from(newsContainer.children).filter(n => n.classList && n.classList.contains('news-item')) : [];
            const newsHtml = newsRows.map(row => {
                const inputs = row.querySelectorAll('.news-input');
                const title = (inputs[0] && inputs[0].value) ? inputs[0].value : 'texto notícia';
                const link = (inputs[1] && inputs[1].value) ? inputs[1].value : 'linklink';
                return `<a href="${link}" target="_blank">${title}</a>\n<br/><br/>`;
            }).join('\n');

            const output = buildInsideTemplate(insideText, newsHtml);

            const insideTextarea = document.getElementById('generatedcode-textarea');
            const insideGeneratedSection = document.getElementById('generatedcode-inside');
            if (insideTextarea) {
                insideTextarea.value = output;
            }
            if (insideGeneratedSection) {
                insideGeneratedSection.style.display = 'block';
            }
        });
    }

    // Outside section generation
    if (outsideGenerate) {
        outsideGenerate.addEventListener('click', () => {
            const outsideText = (document.getElementById('outside-text') || {}).value || '';

            // collect news from the outside container in the exact DOM order
            const newsContainer = document.getElementById('news-container-outside');
            const newsRows = newsContainer ? Array.from(newsContainer.children).filter(n => n.classList && n.classList.contains('news-item')) : [];
            const newsHtml = newsRows.map(row => {
                const inputs = row.querySelectorAll('.news-input');
                const title = (inputs[0] && inputs[0].value) ? inputs[0].value : 'texto notícia';
                const link = (inputs[1] && inputs[1].value) ? inputs[1].value : 'linklink';
                return `<a href="${link}" target="_blank">${title}</a>\n<br/><br/>`;
            }).join('\n');

            const output = buildOutsideTemplate(outsideText, newsHtml);

            const outsideTextarea = document.getElementById('generatedcode-textarea-outside');
            const outsideGeneratedSection = document.getElementById('generatedcode-outside');
            if (outsideTextarea) {
                outsideTextarea.value = output;
            }
            if (outsideGeneratedSection) {
                outsideGeneratedSection.style.display = 'block';
            }
        });
    }
    
    // Configurar botão de reiniciar
    const resetButton = document.querySelector('.delete-button');
    if (resetButton) {
        resetButton.addEventListener('click', () => {
            if (confirm('Tem certeza que deseja limpar todos os dados?')) {
                location.reload();
            }
        });
    }

    // Inicializar os botões de cópia
    initCopyButtons();
    // Inicializar as grelhas de imagens do Gerador
    initGeneratorGrids();
});