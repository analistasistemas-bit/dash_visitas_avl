/**
 * Componente de Tabelas e KPIs
 */
import {
    formatNumber,
    formatCurrencyBRL,
    normalizeRepName
} from '../utils/utils.js';
import {
    getFilteredFaltas,
    getFilteredDivergencias,
    computeKpis,
    computeInsights
} from '../services/dataService.js';

export function buildFaltasTable(repValue) {
    const tbody = document.getElementById("faltasTableBody");
    if (!tbody) return;
    tbody.innerHTML = "";
    const rows = getFilteredFaltas(repValue);

    rows.forEach((row) => {
        const tr = document.createElement("tr");
        const data = row.Data || row["Data/Hora"] || "";
        const repNorm = normalizeRepName(row.Representante);
        tr.innerHTML = `
      <td><span class="pill-rep">${repNorm || "-"}</span></td>
      <td>${row.Cliente || "-"}</td>
      <td>${row.Produto || "-"}</td>
      <td class="text-right">${row.Quantidade != null ? formatNumber(Number(row.Quantidade), 2) : "-"
            }</td>
      <td>${data}</td>
    `;
        tbody.appendChild(tr);
    });
}

export function buildDivTable(repValue) {
    const tbody = document.getElementById("divTableBody");
    if (!tbody) return;
    tbody.innerHTML = "";
    const rows = getFilteredDivergencias(repValue);

    rows.forEach((row) => {
        const tr = document.createElement("tr");
        const data = row.Data || row["Data/Hora"] || "";

        const valorConc = Number(row["Valor Concorrência"]) || 0;
        const valorAvil = Number(row["Valor Avil"]) || 0;

        let percDiff = null;
        if (valorAvil > 0 && valorConc > 0) {
            percDiff = ((valorAvil - valorConc) / valorAvil) * 100;
        }

        let badgeClass = "";
        let badgeLabel = "";
        if (percDiff !== null && isFinite(percDiff)) {
            if (percDiff > 0) {
                badgeClass = "badge badge-danger";
                badgeLabel = "+" + formatNumber(percDiff, 1) + "%";
            } else if (percDiff < 0) {
                badgeClass = "badge badge-warning";
                badgeLabel = formatNumber(percDiff, 1) + "%";
            } else {
                badgeClass = "badge";
                badgeLabel = "0%";
            }
        }

        const repNorm = normalizeRepName(row.Representante);

        tr.innerHTML = `
      <td><span class="pill-rep">${repNorm || "-"}</span></td>
      <td>${row.Cliente || "-"}</td>
      <td>${row.Produto || "-"}</td>
      <td class="text-right">${formatCurrencyBRL(valorConc)}</td>
      <td class="text-right">${formatCurrencyBRL(valorAvil)}</td>
      <td class="text-right">
        ${percDiff === null || !isFinite(percDiff)
                ? "-"
                : `<span class="${badgeClass}">${badgeLabel}</span>`
            }
      </td>
      <td>${row["Condição Pagamento"] || row["Pagamento"] || "-"}</td>
      <td>${data}</td>
    `;
        tbody.appendChild(tr);
    });
}

export function renderKpis(repValue) {
    const kpis = computeKpis(repValue);
    const elements = {
        kpiTotalVisits: document.getElementById("kpiTotalVisits"),
        kpiTotalSales: document.getElementById("kpiTotalSales"),
        kpiAvgVisitsDay: document.getElementById("kpiAvgVisitsDay"),
        kpiMissingProducts: document.getElementById("kpiMissingProducts")
    };

    if (elements.kpiTotalVisits) elements.kpiTotalVisits.textContent = formatNumber(kpis.totalVisits);
    if (elements.kpiTotalSales) elements.kpiTotalSales.textContent = formatCurrencyBRL(kpis.totalSales);
    if (elements.kpiAvgVisitsDay) elements.kpiAvgVisitsDay.textContent = formatNumber(kpis.avgVisitsPerDay, 2);
    if (elements.kpiMissingProducts) elements.kpiMissingProducts.textContent = formatNumber(kpis.missingProductsCount);
}

export function renderInsights(repValue) {
    const ins = computeInsights(repValue);
    const mapping = {
        insightOportunidades: ins.oportunidadesTxt,
        insightMelhorConversao: ins.repsMelhorConversaoTxt,
        insightMaisVisitam: ins.repsMaisVisitamTxt,
        insightProdutosBuscados: ins.produtosMaisBuscadosTxt,
        insightProdutosFaltam: ins.produtosMaisFaltamTxt,
        insightMaiorDivergencia: ins.produtoMaiorDivTxt,
        insightResumoMes: ins.resumoMesTxt
    };

    Object.entries(mapping).forEach(([id, html]) => {
        const el = document.getElementById(id);
        if (el) el.innerHTML = html;
    });
}
