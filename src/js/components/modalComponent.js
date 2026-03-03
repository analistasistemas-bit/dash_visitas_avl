/**
 * Componente de Modal de Detalhes
 */
import { state } from '../state.js';
import {
    normalizeRepName,
    formatNumber,
    formatCurrencyBRL,
    parseDateBRToDateObj
} from '../utils/utils.js';
import {
    filterByRep
} from '../services/dataService.js';

let salesDetailSort = { column: "data", asc: true };

export function getSalesDetailRows(repValue) {
    const filtered = filterByRep(repValue, state.compradosRaw);
    const rows = [];

    filtered.forEach((row) => {
        const total = Number(row.Total) || 0;
        const qtd = Number(row.Quantidade) || 0;
        const precoUnit = Number(row["Preço Unitário"] || row["Preco Unitario"] || row.PrecoUnitario || 0);
        const dataStr = row.Data || row["Data/Hora"] || "";
        const dataObj = parseDateBRToDateObj(dataStr);

        if (!total && !qtd && !precoUnit && !dataStr) return;

        rows.push({
            dataStr,
            dataObj,
            representante: normalizeRepName(row.Representante),
            cliente: ((row.Cliente ?? "") + "").trim(),
            produto: ((row.Produto ?? "") + "").trim(),
            quantidade: qtd,
            precoUnit,
            total
        });
    });

    const col = salesDetailSort.column;
    const ascFactor = salesDetailSort.asc ? 1 : -1;

    rows.sort((a, b) => {
        if (col === "data") {
            const ad = a.dataObj || new Date(0);
            const bd = b.dataObj || new Date(0);
            const diff = ad - bd;
            if (diff !== 0) return diff * ascFactor;
            return a.cliente.localeCompare(b.cliente, "pt-BR");
        }
        if (col === "cliente") {
            return ascFactor * a.cliente.localeCompare(b.cliente, "pt-BR");
        }
        if (col === "produto") {
            return ascFactor * a.produto.localeCompare(b.produto, "pt-BR");
        }
        if (col === "total") {
            const diff = a.total - b.total;
            if (diff !== 0) return diff * ascFactor;
            return a.cliente.localeCompare(b.cliente, "pt-BR");
        }
        return 0;
    });

    return rows;
}

export function renderSalesDetailTable(repValue) {
    const tbody = document.getElementById("salesDetailBody");
    const subtitleEl = document.getElementById("salesDetailSubtitle");
    const totalValueEl = document.getElementById("salesDetailTotalValue");
    const countEl = document.getElementById("salesDetailCount");
    const repSelect = document.getElementById("repFilter");

    if (!tbody) return;

    const rows = getSalesDetailRows(repValue);
    tbody.innerHTML = "";

    let totalGeral = 0;

    rows.forEach((r) => {
        totalGeral += r.total;
        const tr = document.createElement("tr");
        tr.innerHTML = `
      <td>${r.dataStr || "-"}</td>
      <td><span class="pill-rep">${r.representante || "-"}</span></td>
      <td>${r.cliente || "-"}</td>
      <td>${r.produto || "-"}</td>
      <td class="text-right">${r.quantidade ? formatNumber(r.quantidade, 2) : "-"}</td>
      <td class="text-right">${r.precoUnit ? formatCurrencyBRL(r.precoUnit) : "-"}</td>
      <td class="text-right">${formatCurrencyBRL(r.total)}</td>
    `;
        tbody.appendChild(tr);
    });

    if (totalValueEl) totalValueEl.textContent = formatCurrencyBRL(totalGeral);

    if (countEl) {
        if (rows.length === 0) {
            countEl.textContent = "Nenhum registro de venda para o filtro atual.";
        } else {
            const textoQtd = rows.length === 1 ? "1 registro" : rows.length + " registros";
            countEl.textContent = textoQtd + " · clique nas colunas destacadas para reordenar.";
        }
    }

    if (subtitleEl) {
        const repLabel =
            repValue && repValue !== "__ALL__"
                ? "Representante: " + (repSelect ? repSelect.options[repSelect.selectedIndex].textContent : repValue)
                : "Todos os representantes";

        subtitleEl.textContent = repLabel + " · " + (rows.length || 0) + " venda(s) considerada(s) no período.";
    }
}

export function openSalesDetailModal() {
    const modal = document.getElementById("salesDetailModal");
    if (!modal) return;
    const repSelect = document.getElementById("repFilter");
    const repValue = repSelect ? repSelect.value || "__ALL__" : "__ALL__";

    salesDetailSort = { column: "data", asc: true };

    modal.querySelectorAll("th[data-sort]").forEach((th) => {
        th.classList.remove("sorted-asc", "sorted-desc");
    });
    const thData = modal.querySelector('th[data-sort="data"]');
    if (thData) thData.classList.add("sorted-asc");

    renderSalesDetailTable(repValue);

    modal.classList.remove("hidden");
    modal.setAttribute("aria-hidden", "false");
}

export function closeSalesDetailModal() {
    const modal = document.getElementById("salesDetailModal");
    if (!modal) return;
    modal.classList.add("hidden");
    modal.setAttribute("aria-hidden", "true");
}

export function initSalesDetailModal() {
    const modal = document.getElementById("salesDetailModal");
    if (!modal) return;

    const overlay = document.getElementById("salesDetailOverlay");
    const btnClose = document.getElementById("salesDetailClose");
    const repSelect = document.getElementById("repFilter");
    const kpiSalesValue = document.getElementById("kpiTotalSales");

    if (kpiSalesValue) {
        const card = kpiSalesValue.closest(".card");
        if (card) {
            card.classList.add("card-clickable");
            card.addEventListener("click", () => {
                openSalesDetailModal();
            });
        }
    }

    if (overlay) overlay.addEventListener("click", closeSalesDetailModal);
    if (btnClose) btnClose.addEventListener("click", closeSalesDetailModal);

    document.addEventListener("keydown", (ev) => {
        if (ev.key === "Escape") {
            closeSalesDetailModal();
        }
    });

    if (repSelect) {
        repSelect.addEventListener("change", () => {
            if (!modal.classList.contains("hidden")) {
                const repValue = repSelect.value || "__ALL__";
                renderSalesDetailTable(repValue);
            }
        });
    }

    modal.querySelectorAll("th[data-sort]").forEach((th) => {
        th.addEventListener("click", () => {
            const col = th.getAttribute("data-sort");
            if (!col) return;

            if (salesDetailSort.column === col) {
                salesDetailSort.asc = !salesDetailSort.asc;
            } else {
                salesDetailSort.column = col;
                salesDetailSort.asc = true;
            }

            modal.querySelectorAll("th[data-sort]").forEach((other) => {
                other.classList.remove("sorted-asc", "sorted-desc");
            });
            th.classList.add(salesDetailSort.asc ? "sorted-asc" : "sorted-desc");

            const repValue = (document.getElementById("repFilter") || {}).value || "__ALL__";
            renderSalesDetailTable(repValue);
        });
    });
}
