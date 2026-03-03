/**
 * Entry Point Principal - Dashboard AVIL
 */
import { state, setState } from './state.js';
import * as ExcelService from './services/excelService.js';
import * as DataService from './services/dataService.js';
import * as Charts from './components/chartComponent.js';
import * as Tables from './components/tableComponent.js';
import * as Modals from './components/modalComponent.js';
import { generatePDF } from './utils/pdfExport.js';

/**
 * Inicialização do Filtro de Representantes
 */
export function initRepFilter(refresh = false) {
    const select = document.getElementById("repFilter");
    if (!select) return;

    if (!refresh) {
        select.addEventListener("change", () => {
            renderAll(select.value);
        });
    }

    // Limpa opções (mantendo Geral)
    select.querySelectorAll("option:not([value='__ALL__'])").forEach((opt) => opt.remove());

    const reps = DataService.getUniqueRepresentantes();
    reps.forEach((rep) => {
        const opt = document.createElement("option");
        opt.value = rep;
        opt.textContent = rep;
        select.appendChild(opt);
    });

    select.value = "__ALL__";
}

/**
 * Renderização Global
 */
export function renderAll(repValue) {
    // Cálculos Básicos
    const visitsData = DataService.computeVisitsData(repValue);
    const salesByRep = DataService.computeSalesByRep(repValue);
    const typeByRep = DataService.computeVisitTypeByRep(repValue);

    // Cálculos por Tipo
    const visitsDataVisita = DataService.computeVisitsDataByTipo(repValue, "VISITA");
    const visitsDataLigacao = DataService.computeVisitsDataByTipo(repValue, "LIGACAO");
    const salesByRepVisita = DataService.computeSalesByRepByTipo(repValue, "VISITA");
    const salesByRepLigacao = DataService.computeSalesByRepByTipo(repValue, "LIGACAO");

    // Atualizar Gráficos Principais
    Charts.buildVisitsChart(visitsData.visitsByRep, visitsData.totalVisits);
    Charts.buildSalesChart(salesByRep);
    Charts.buildAvgVisitsChart(visitsData.avgVisitsByRep);
    Charts.buildVisitTypeChart(typeByRep);
    Charts.buildWeekdayHeatmap(visitsData.visitsByWeekday);

    // Atualizar Gráficos de Visita vs Ligação
    Charts.buildVisitsChartVisita(visitsDataVisita.visitsByRep, visitsDataVisita.totalVisits);
    Charts.buildVisitsChartLigacao(visitsDataLigacao.visitsByRep, visitsDataLigacao.totalVisits);
    Charts.buildSalesChartVisita(salesByRepVisita);
    Charts.buildSalesChartLigacao(salesByRepLigacao);
    Charts.buildAvgVisitsChartVisita(visitsDataVisita.avgVisitsByRep);
    Charts.buildAvgVisitsChartLigacao(visitsDataLigacao.avgVisitsByRep);

    // Tabelas, KPIs e Insights
    Tables.buildFaltasTable(repValue);
    Tables.buildDivTable(repValue);
    Tables.renderKpis(repValue);
    Tables.renderInsights(repValue);
}

/**
 * Atualiza o rótulo do período baseado no nome do arquivo
 */
function updatePeriodFromFileName(fileName) {
    const periodLabel = document.getElementById("periodLabel");
    if (!periodLabel || !fileName) {
        if (periodLabel) periodLabel.textContent = "Representantes · Aguardando Importação";
        return;
    }

    const match = fileName.match(/(\d{2})[^\d]?(\d{4})/);
    if (!match) {
        periodLabel.textContent = "Representantes · Arquivo importado";
        return;
    }

    const mesNum = parseInt(match[1], 10);
    const ano = match[2];
    const meses = [
        "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
        "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
    ];

    let textoMes = (mesNum >= 1 && mesNum <= 12) ? meses[mesNum - 1] : `Mês ${mesNum}`;
    periodLabel.textContent = `Representantes · ${textoMes}/${ano}`;
}

/**
 * Configuração de Importação
 */
function initFileImport() {
    const input = document.getElementById("fileInput");
    if (!input) return;

    input.addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (!file) return;

        try {
            ExcelService.handleFileImport(file, (fileName) => {
                try {
                    updatePeriodFromFileName(fileName);
                    initRepFilter(true);
                    renderAll("__ALL__");
                } catch (renderError) {
                    console.error("Erro ao renderizar dashboard após importação:", renderError);
                    alert("Dados importados, mas houve um erro ao atualizar o painel.");
                }
            });
        } catch (importError) {
            console.error("Erro ao iniciar importação:", importError);
            alert("Falha ao iniciar a leitura do arquivo.");
        }
    });
}

/**
 * Configuração de Exportação
 */
function buildExportFileName(suffix) {
    const baseName = (state.currentFileName || "Dashboard").replace(/\.[^/.]+$/, "");
    return `${baseName} - ${suffix}.xlsx`;
}

function initExportButtons() {
    const repSelect = document.getElementById("repFilter");

    // Lógica dos Dropdowns
    const dropdowns = document.querySelectorAll('.export-dropdown');
    dropdowns.forEach(dd => {
        const trigger = dd.querySelector('.dropdown-trigger');
        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            // Fecha outros abertos
            dropdowns.forEach(other => {
                if (other !== dd) other.classList.remove('active');
            });
            dd.classList.toggle('active');
        });
    });

    // Fecha ao clicar fora
    document.addEventListener('click', () => {
        dropdowns.forEach(dd => dd.classList.remove('active'));
    });

    const setupBtn = (id, exportFunc, suffix, dataFunc) => {
        const btn = document.getElementById(id);
        if (!btn) return;
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const rep = repSelect ? repSelect.value : "__ALL__";
            const rows = dataFunc(rep);
            if (!rows.length) {
                alert("Não há dados para exportar com o filtro atual.");
                return;
            }
            exportFunc(rows, buildExportFileName(suffix));
            btn.closest('.export-dropdown').classList.remove('active');
        });
    };

    const setupPdfBtn = (id, selector, suffix) => {
        const btn = document.getElementById(id);
        if (!btn) return;
        btn.addEventListener("click", async (e) => {
            e.stopPropagation();
            const originalHTML = btn.innerHTML;
            btn.innerHTML = `<i class="ri-loader-4-line ri-spin"></i> Gerando...`;

            const fileName = buildExportFileName(suffix);
            const success = await generatePDF(selector, fileName);

            btn.innerHTML = originalHTML;
            btn.closest('.export-dropdown').classList.remove('active');

            if (!success) {
                alert("Erro ao gerar PDF.");
            }
        });
    };

    // Visitas
    setupBtn("btnExportVisitasXLSX", ExcelService.exportVisitasTratadas, "Visitas Tratadas", DataService.getVisitasTratadas);
    setupPdfBtn("btnExportVisitasPDF", ".dashboard-shell", "Visitas Tratadas");

    // Faltas
    const getFaltasData = (rep) => DataService.getFilteredFaltas(rep).map(row => ({
        Representante: DataService.normalizeRepName(row.Representante),
        Cliente: row.Cliente || "",
        Produto: row.Produto || "",
        Quantidade: row.Quantidade || "",
        Data: row.Data || ""
    }));
    setupBtn("btnExportFaltasXLSX", (rows, name) => ExcelService.exportGenericSheet(rows, "Faltas", name), "Produtos em Falta", getFaltasData);
    setupPdfBtn("btnExportFaltasPDF", "#cardFaltas", "Produtos em Falta");

    // Divergências
    const getDivData = (rep) => DataService.getFilteredDivergencias(rep).map(row => ({
        Representante: DataService.normalizeRepName(row.Representante),
        Cliente: row.Cliente || "",
        Produto: row.Produto || "",
        "Valor Concorrência": row["Valor Concorrência"],
        "Valor Avil": row["Valor Avil"],
        Data: row.Data || ""
    }));
    setupBtn("btnExportDivXLSX", (rows, name) => ExcelService.exportGenericSheet(rows, "Divergências", name), "Divergências", getDivData);
    setupPdfBtn("btnExportDivPDF", "#cardDivergencias", "Divergências");

    const btnExportPDFMain = document.getElementById("btnExportPDF");
    if (btnExportPDFMain) {
        btnExportPDFMain.addEventListener("click", async () => {
            const originalText = btnExportPDFMain.innerHTML;
            const setStatus = (msg) => {
                btnExportPDFMain.innerHTML = `<i class="ri-loader-4-line ri-spin"></i> ${msg}`;
            };

            const fileName = (state.currentFileName || "Dashboard").replace(/\.[^/.]+$/, "");
            const success = await generatePDF('.dashboard-shell', fileName, setStatus);

            if (success) {
                btnExportPDFMain.innerHTML = `<i class="ri-checkbox-circle-line"></i> Concluído!`;
                setTimeout(() => {
                    btnExportPDFMain.innerHTML = originalText;
                }, 3000);
            } else {
                btnExportPDFMain.innerHTML = `<i class="ri-error-warning-line"></i> Erro ao gerar PDF`;
                setTimeout(() => {
                    btnExportPDFMain.innerHTML = originalText;
                }, 3000);
            }
        });
    }
}

/**
 * Alternância de Tema
 */
function initThemeToggle() {
    const toggle = document.getElementById("themeToggle");
    if (!toggle) return;
    toggle.addEventListener("change", () => {
        document.body.classList.toggle("theme-dark", toggle.checked);
    });
}

/**
 * Modo Apresentação
 */
function initPresentationButton() {
    const btn = document.getElementById("btnPresentation");
    if (!btn) return;

    btn.addEventListener("click", () => {
        state.isPresentationMode = !state.isPresentationMode;
        document.body.classList.toggle("presentation-mode", state.isPresentationMode);
        btn.innerHTML = state.isPresentationMode
            ? '⬅️ Sair do modo apresentação'
            : '<i class="ri-slideshow-line"></i> Modo apresentação';

        if (state.isPresentationMode) {
            if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
        } else {
            if (document.fullscreenElement) document.exitFullscreen();
        }
    });

    document.addEventListener("fullscreenchange", () => {
        if (!document.fullscreenElement && state.isPresentationMode) {
            state.isPresentationMode = false;
            document.body.classList.remove("presentation-mode");
            btn.innerHTML = '<i class="ri-slideshow-line"></i> Modo apresentação';
        }
    });
}

/**
 * Bootstrap da Aplicação
 */
document.addEventListener("DOMContentLoaded", () => {
    initThemeToggle();
    initFileImport();
    initRepFilter();
    initExportButtons();
    initPresentationButton();
    Modals.initSalesDetailModal();

    // Render inicial manual se necessário (vazio)
    renderAll("__ALL__");
});
