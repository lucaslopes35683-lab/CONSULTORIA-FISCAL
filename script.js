// ============================================
// KRISTOFERSON CONSULTORIA FISCAL - JAVASCRIPT
// ============================================

// Função para formatar valores em moeda
function formatarMoeda(valor) {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(valor);
}

// Função para calcular o impacto da reforma
function calcularReforma() {
    const faturamento = parseFloat(document.getElementById('faturamento').value) || 0;
    const regime = document.getElementById('regime').value;
    const setor = document.getElementById('setor').value;
    const insumos = parseFloat(document.getElementById('insumos').value) || 0;
    const exportacao = parseFloat(document.getElementById('exportacao').value) || 0;

    if (faturamento <= 0) {
        alert('Por favor, insira um faturamento válido');
        return;
    }

    // Cálculos do sistema anterior
    let impostos_anterior = 0;
    let irpj_anterior = 0;
    let csll_anterior = 0;
    let pis_anterior = 0;
    let cofins_anterior = 0;
    let icms_anterior = 0;

    // Cálculos do sistema novo
    let impostos_novo = 0;
    let irpj_novo = 0;
    let csll_novo = 0;
    let cbs_novo = 0;
    let ibs_novo = 0;
    let seletivo_novo = 0;

    // Faturamento tributável (excluindo exportações)
    const faturamento_tributavel = faturamento * (1 - exportacao / 100);
    const faturamento_exportacao = faturamento * (exportacao / 100);

    // ========== SISTEMA ANTERIOR ==========
    if (regime === 'simples') {
        // Simples Nacional - alíquota média de 15%
        impostos_anterior = faturamento_tributavel * 0.15;
    } else if (regime === 'presumido') {
        // Lucro Presumido
        const lucro_presumido = faturamento_tributavel * (setor === 'servicos' ? 0.32 : 0.20);
        irpj_anterior = lucro_presumido * 0.15;
        csll_anterior = lucro_presumido * 0.09;
        pis_anterior = faturamento_tributavel * 0.0165;
        cofins_anterior = faturamento_tributavel * 0.076;
        icms_anterior = faturamento_tributavel * 0.18 * 0.7; // Com créditos parciais
        impostos_anterior = irpj_anterior + csll_anterior + pis_anterior + cofins_anterior + icms_anterior;
    } else if (regime === 'real') {
        // Lucro Real
        const lucro_real = faturamento_tributavel * 0.25;
        irpj_anterior = lucro_real * 0.15;
        csll_anterior = lucro_real * 0.09;
        pis_anterior = faturamento_tributavel * 0.0165;
        cofins_anterior = faturamento_tributavel * 0.076;
        icms_anterior = faturamento_tributavel * 0.18 * 0.5; // Com créditos
        impostos_anterior = irpj_anterior + csll_anterior + pis_anterior + cofins_anterior + icms_anterior;
    }

    // ========== SISTEMA NOVO ==========
    if (regime === 'simples') {
        // Simples Nacional - alíquota média de 18% (com IBS/CBS)
        impostos_novo = faturamento_tributavel * 0.18;
    } else if (regime === 'presumido') {
        // Lucro Presumido
        const lucro_presumido = faturamento_tributavel * (setor === 'servicos' ? 0.32 : 0.20);
        irpj_novo = lucro_presumido * 0.15;
        csll_novo = lucro_presumido * 0.09;
        
        // CBS e IBS
        const cbs_aliquota = 0.05;
        const ibs_aliquota = 0.15;
        
        cbs_novo = faturamento_tributavel * cbs_aliquota;
        ibs_novo = faturamento_tributavel * ibs_aliquota;
        
        impostos_novo = irpj_novo + csll_novo + cbs_novo + ibs_novo;
    } else if (regime === 'real') {
        // Lucro Real
        const lucro_real = faturamento_tributavel * 0.25;
        irpj_novo = lucro_real * 0.15;
        csll_novo = lucro_real * 0.09;
        
        // CBS e IBS com créditos
        const cbs_aliquota = 0.05;
        const ibs_aliquota = 0.15;
        const aliquota_combinada = cbs_aliquota + ibs_aliquota;
        
        const cbs_ibs_bruto = faturamento_tributavel * aliquota_combinada;
        const cbs_ibs_credito = (faturamento_tributavel * insumos / 100) * aliquota_combinada;
        
        cbs_novo = (faturamento_tributavel * cbs_aliquota) - (faturamento_tributavel * insumos / 100 * cbs_aliquota);
        ibs_novo = (faturamento_tributavel * ibs_aliquota) - (faturamento_tributavel * insumos / 100 * ibs_aliquota);
        
        impostos_novo = irpj_novo + csll_novo + cbs_novo + ibs_novo;
    }

    // Cálculo de exportações (alíquota zero)
    if (faturamento_exportacao > 0) {
        // Exportações têm alíquota zero, mas recuperam créditos
        const credito_exportacao = faturamento_exportacao * (insumos / 100) * 0.20;
        impostos_novo -= credito_exportacao;
    }

    // Diferença
    const diferenca = impostos_novo - impostos_anterior;
    const percentual_diferenca = (diferenca / impostos_anterior) * 100;

    // Exibir resultados
    document.getElementById('resultados').style.display = 'block';
    
    document.getElementById('impostos-anterior').textContent = formatarMoeda(impostos_anterior);
    document.getElementById('percentual-anterior').textContent = ((impostos_anterior / faturamento) * 100).toFixed(2) + '%';
    
    document.getElementById('impostos-novo').textContent = formatarMoeda(impostos_novo);
    document.getElementById('percentual-novo').textContent = ((impostos_novo / faturamento) * 100).toFixed(2) + '%';
    
    document.getElementById('diferenca').textContent = formatarMoeda(Math.abs(diferenca));
    document.getElementById('percentual-diferenca').textContent = Math.abs(percentual_diferenca).toFixed(2) + '%';
    
    // Cor do card de diferença
    const card_diferenca = document.getElementById('card-diferenca');
    if (diferenca < 0) {
        card_diferenca.style.background = 'linear-gradient(135deg, var(--success-color) 0%, #059669 100%)';
        document.getElementById('percentual-diferenca').textContent = '↓ ' + Math.abs(percentual_diferenca).toFixed(2) + '% (Redução)';
    } else {
        card_diferenca.style.background = 'linear-gradient(135deg, var(--danger-color) 0%, #dc2626 100%)';
        document.getElementById('percentual-diferenca').textContent = '↑ ' + percentual_diferenca.toFixed(2) + '% (Aumento)';
    }

    // Detalhamento anterior
    document.getElementById('irpj-anterior').textContent = formatarMoeda(irpj_anterior);
    document.getElementById('csll-anterior').textContent = formatarMoeda(csll_anterior);
    document.getElementById('pis-anterior').textContent = formatarMoeda(pis_anterior);
    document.getElementById('cofins-anterior').textContent = formatarMoeda(cofins_anterior);
    document.getElementById('icms-anterior').textContent = formatarMoeda(icms_anterior);
    document.getElementById('total-anterior').textContent = formatarMoeda(impostos_anterior);

    // Detalhamento novo
    document.getElementById('irpj-novo').textContent = formatarMoeda(irpj_novo);
    document.getElementById('csll-novo').textContent = formatarMoeda(csll_novo);
    document.getElementById('cbs-novo').textContent = formatarMoeda(cbs_novo);
    document.getElementById('ibs-novo').textContent = formatarMoeda(ibs_novo);
    document.getElementById('seletivo-novo').textContent = formatarMoeda(seletivo_novo);
    document.getElementById('total-novo').textContent = formatarMoeda(impostos_novo);

    // Análise
    let analise_texto = '';
    if (regime === 'simples') {
        analise_texto = '<p><strong>Análise para Simples Nacional:</strong></p>';
        if (diferenca > 0) {
            analise_texto += '<p>Sua empresa terá um aumento de carga tributária. Considere analisar a migração para Lucro Real se tiver alto consumo de insumos.</p>';
        } else {
            analise_texto += '<p>Sua empresa se beneficiará com a reforma. A redução de carga tributária melhorará sua competitividade.</p>';
        }
    } else if (regime === 'presumido') {
        analise_texto = '<p><strong>Análise para Lucro Presumido:</strong></p>';
        if (setor === 'servicos') {
            analise_texto += '<p>⚠️ Prestadores de serviços podem ter aumento significativo de carga. Recomenda-se análise urgente de migração para Lucro Real.</p>';
        } else {
            analise_texto += '<p>Seu setor pode ter impacto moderado. Avalie a possibilidade de migração para Lucro Real.</p>';
        }
    } else if (regime === 'real') {
        analise_texto = '<p><strong>Análise para Lucro Real:</strong></p>';
        if (diferenca < 0) {
            analise_texto += '<p>✓ Sua empresa se beneficiará significativamente com a reforma. A recuperação de créditos de IBS/CBS reduzirá sua carga tributária.</p>';
        } else {
            analise_texto += '<p>Sua empresa terá impacto moderado. A recuperação de créditos ainda oferece vantagens.</p>';
        }
    }

    analise_texto += '<p><strong>Recomendação:</strong> Consulte um profissional contábil especializado para planejamento tributário específico da sua empresa.</p>';
    
    document.getElementById('analise-texto').innerHTML = analise_texto;

    // Scroll para resultados
    document.getElementById('resultados').scrollIntoView({ behavior: 'smooth' });
}

// Função para limpar calculadora
function limparCalculadora() {
    document.getElementById('faturamento').value = '1000000';
    document.getElementById('regime').value = 'simples';
    document.getElementById('setor').value = 'comercio';
    document.getElementById('insumos').value = '50';
    document.getElementById('exportacao').value = '0';
    document.getElementById('resultados').style.display = 'none';
}

// Função para simular cenários pré-configurados
function simularCenario(cenario) {
    switch(cenario) {
        case 'pequeno-comercio':
            document.getElementById('faturamento').value = '500000';
            document.getElementById('regime').value = 'simples';
            document.getElementById('setor').value = 'comercio';
            document.getElementById('insumos').value = '60';
            document.getElementById('exportacao').value = '0';
            break;
        case 'prestador-servicos':
            document.getElementById('faturamento').value = '1000000';
            document.getElementById('regime').value = 'presumido';
            document.getElementById('setor').value = 'servicos';
            document.getElementById('insumos').value = '30';
            document.getElementById('exportacao').value = '0';
            break;
        case 'industria':
            document.getElementById('faturamento').value = '10000000';
            document.getElementById('regime').value = 'real';
            document.getElementById('setor').value = 'industria';
            document.getElementById('insumos').value = '50';
            document.getElementById('exportacao').value = '0';
            break;
        case 'exportador':
            document.getElementById('faturamento').value = '5000000';
            document.getElementById('regime').value = 'real';
            document.getElementById('setor').value = 'industria';
            document.getElementById('insumos').value = '60';
            document.getElementById('exportacao').value = '40';
            break;
    }
    
    // Scroll para calculadora
    document.querySelector('.calculator-inputs').scrollIntoView({ behavior: 'smooth' });
    
    // Calcular automaticamente
    setTimeout(() => {
        calcularReforma();
    }, 300);
}

// Função para filtrar glossário
function filtrarGlossario() {
    const searchTerm = document.getElementById('searchGlossary').value.toLowerCase();
    const glossaryList = document.getElementById('glossaryList');
    const terms = glossaryList.querySelectorAll('.glossary-term');
    
    let termos_encontrados = 0;
    
    terms.forEach(term => {
        const termText = term.textContent.toLowerCase();
        if (termText.includes(searchTerm)) {
            term.style.display = 'block';
            termos_encontrados++;
        } else {
            term.style.display = 'none';
        }
    });
    
    // Mostrar/ocultar letras vazias
    const letters = glossaryList.querySelectorAll('.glossary-letter');
    letters.forEach(letter => {
        const visibleTerms = letter.querySelectorAll('.glossary-term[style="display: block"]').length;
        if (visibleTerms === 0) {
            letter.style.display = 'none';
        } else {
            letter.style.display = 'block';
        }
    });
}

// Função para scroll suave
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});

// Função para destacar link ativo na navegação
function atualizarNavegacaoAtiva() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-links a');
    
    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage || (currentPage === '' && href === 'index.html')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

// Executar ao carregar a página
document.addEventListener('DOMContentLoaded', function() {
    atualizarNavegacaoAtiva();
    
    // Ocultar resultados inicialmente
    const resultados = document.getElementById('resultados');
    if (resultados) {
        resultados.style.display = 'none';
    }
});

// Função para animação de entrada
function animar_elementos() {
    const elementos = document.querySelectorAll('.highlight-card, .category-card, .benefit-item');
    
    elementos.forEach((el, index) => {
        setTimeout(() => {
            el.classList.add('fade-in');
        }, index * 100);
    });
}

// Executar animação ao carregar
window.addEventListener('load', animar_elementos);

// Função para expandir/colapsar seções (opcional)
function toggleSecao(id) {
    const secao = document.getElementById(id);
    if (secao) {
        secao.style.display = secao.style.display === 'none' ? 'block' : 'none';
    }
}

// Função para imprimir página
function imprimirPagina() {
    window.print();
}

// Função para compartilhar
function compartilhar(titulo) {
    if (navigator.share) {
        navigator.share({
            title: titulo,
            text: 'Aprenda sobre a Reforma Tributária com a Kristoferson Consultoria Fiscal',
            url: window.location.href
        });
    } else {
        alert('Copie o link para compartilhar: ' + window.location.href);
    }
}

// Adicionar evento de Enter para calcular
document.addEventListener('DOMContentLoaded', function() {
    const inputs = document.querySelectorAll('.calculator-inputs input, .calculator-inputs select');
    inputs.forEach(input => {
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                calcularReforma();
            }
        });
    });
});
