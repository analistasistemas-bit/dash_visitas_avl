/**
 * Componente de Gráficos (Chart.js)
 */
import { formatNumber, formatCurrencyBRL } from '../utils/utils.js';

// Cache local de instâncias de gráficos para permitir o .destroy()
const charts = {
    visitsChart: null,
    salesChart: null,
    avgVisitsChart: null,
    visitTypeChart: null,
    visitsChartVisita: null,
    visitsChartLigacao: null,
    salesChartVisita: null,
    salesChartLigacao: null,
    avgVisitsChartVisita: null,
    avgVisitsChartLigacao: null
};

// --- GRÁFICOS GERAIS ---

export function buildVisitsChart(visitsByRep, totalVisits) {
    const canvas = document.getElementById("visitsChart");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const labels = Object.keys(visitsByRep).sort((a, b) => a.localeCompare(b, "pt-BR"));
    const data = labels.map((rep) => visitsByRep[rep]);

    if (charts.visitsChart) charts.visitsChart.destroy();

    const subtitle = document.getElementById("visitsChartSubtitle");
    if (subtitle) {
        subtitle.textContent = "Total de visitas: " + formatNumber(totalVisits);
    }

    charts.visitsChart = new window.Chart(ctx, {
        type: "bar",
        data: {
            labels,
            datasets: [
                {
                    label: "Visitas únicas",
                    data,
                    borderWidth: 1.5,
                    borderRadius: 8,
                    backgroundColor: "rgba(244,124,32,0.88)",
                    hoverBackgroundColor: "rgba(255,166,77,0.98)",
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    usePointStyle: true,
                    callbacks: {
                        label: (ctx) => "Visitas: " + formatNumber(ctx.parsed.y || 0),
                    },
                },
            },
            scales: {
                x: {
                    grid: { display: false },
                    ticks: { font: { size: 11 } },
                },
                y: {
                    beginAtZero: true,
                    grid: { color: "rgba(148,163,184,0.4)", drawBorder: false },
                    ticks: { precision: 0 },
                },
            },
        },
    });
}

export function buildSalesChart(salesByRep) {
    const canvas = document.getElementById("salesChart");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const labels = Object.keys(salesByRep).sort((a, b) => a.localeCompare(b, "pt-BR"));
    const data = labels.map((rep) => salesByRep[rep]);

    if (charts.salesChart) charts.salesChart.destroy();

    charts.salesChart = new window.Chart(ctx, {
        type: "bar",
        data: {
            labels,
            datasets: [
                {
                    label: "Valor vendido (R$)",
                    data,
                    borderWidth: 1.5,
                    borderRadius: 8,
                    backgroundColor: "rgba(0,75,147,0.9)",
                    hoverBackgroundColor: "rgba(11,99,176,0.98)",
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    usePointStyle: true,
                    callbacks: {
                        label: (ctx) =>
                            "Vendas: " + formatCurrencyBRL(ctx.parsed.y || 0),
                    },
                },
            },
            scales: {
                x: {
                    grid: { display: false },
                    ticks: { font: { size: 11 } },
                },
                y: {
                    beginAtZero: true,
                    grid: { color: "rgba(148,163,184,0.4)", drawBorder: false },
                    ticks: {
                        callback: (val) => formatCurrencyBRL(val),
                    },
                },
            },
        },
    });
}

export function buildAvgVisitsChart(avgVisitsByRep) {
    const canvas = document.getElementById("avgVisitsChart");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const labels = Object.keys(avgVisitsByRep).sort((a, b) => a.localeCompare(b, "pt-BR"));
    const data = labels.map((rep) => avgVisitsByRep[rep]);

    if (charts.avgVisitsChart) charts.avgVisitsChart.destroy();

    charts.avgVisitsChart = new window.Chart(ctx, {
        type: "bar",
        data: {
            labels,
            datasets: [
                {
                    label: "Média de visitas / dia",
                    data,
                    borderWidth: 1.5,
                    borderRadius: 8,
                    backgroundColor: "rgba(37,99,235,0.9)",
                    hoverBackgroundColor: "rgba(59,130,246,0.98)",
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    usePointStyle: true,
                    callbacks: {
                        label: (ctx) =>
                            "Média de visitas/dia: " +
                            formatNumber(ctx.parsed.y || 0, 2),
                    },
                },
            },
            scales: {
                x: {
                    grid: { display: false },
                    ticks: { font: { size: 11 } },
                },
                y: {
                    beginAtZero: true,
                    grid: { color: "rgba(148,163,184,0.4)", drawBorder: false },
                    ticks: {
                        callback: (val) => formatNumber(val, 1),
                    },
                },
            },
        },
    });
}

// --- GRÁFICOS ESPECIALIZADOS (VISITA / LIGAÇÃO) ---

export function buildVisitsChartVisita(visitsByRep, totalVisits) {
    const canvas = document.getElementById("visitsChartVisita");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const labels = Object.keys(visitsByRep).sort((a, b) => a.localeCompare(b, "pt-BR"));
    const data = labels.map((rep) => visitsByRep[rep]);

    if (charts.visitsChartVisita) charts.visitsChartVisita.destroy();

    const subtitle = document.getElementById("visitsChartVisitaSubtitle");
    if (subtitle) {
        subtitle.textContent = "Total de visitas (visita presencial): " + formatNumber(totalVisits);
    }

    charts.visitsChartVisita = new window.Chart(ctx, {
        type: "bar",
        data: {
            labels,
            datasets: [
                {
                    label: "Visitas presenciais",
                    data,
                    borderWidth: 1.5,
                    borderRadius: 8,
                    backgroundColor: "rgba(244,124,32,0.88)",
                    hoverBackgroundColor: "rgba(255,166,77,0.98)",
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    usePointStyle: true,
                    callbacks: {
                        label: (ctx) => "Visitas: " + formatNumber(ctx.parsed.y || 0),
                    },
                },
            },
            scales: {
                y: { beginAtZero: true, ticks: { precision: 0 } },
            },
        },
    });
}

export function buildVisitsChartLigacao(visitsByRep, totalVisits) {
    const canvas = document.getElementById("visitsChartLigacao");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const labels = Object.keys(visitsByRep).sort((a, b) => a.localeCompare(b, "pt-BR"));
    const data = labels.map((rep) => visitsByRep[rep]);

    if (charts.visitsChartLigacao) charts.visitsChartLigacao.destroy();

    const subtitle = document.getElementById("visitsChartLigacaoSubtitle");
    if (subtitle) {
        subtitle.textContent = "Total de visitas (ligação): " + formatNumber(totalVisits);
    }

    charts.visitsChartLigacao = new window.Chart(ctx, {
        type: "bar",
        data: {
            labels,
            datasets: [
                {
                    label: "Visitas via ligação",
                    data,
                    borderWidth: 1.5,
                    borderRadius: 8,
                    backgroundColor: "rgba(20,184,166,0.85)",
                    hoverBackgroundColor: "rgba(45,212,191,0.98)",
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    usePointStyle: true,
                    callbacks: {
                        label: (ctx) => "Ligações: " + formatNumber(ctx.parsed.y || 0),
                    },
                },
            },
            scales: {
                y: { beginAtZero: true, ticks: { precision: 0 } },
            },
        },
    });
}

export function buildSalesChartVisita(salesByRep) {
    const canvas = document.getElementById("salesChartVisita");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const labels = Object.keys(salesByRep).sort((a, b) => a.localeCompare(b, "pt-BR"));
    const data = labels.map((rep) => salesByRep[rep]);

    if (charts.salesChartVisita) charts.salesChartVisita.destroy();

    charts.salesChartVisita = new window.Chart(ctx, {
        type: "bar",
        data: {
            labels,
            datasets: [
                {
                    label: "Vendas (Visita) (R$)",
                    data,
                    borderWidth: 1.5,
                    borderRadius: 8,
                    backgroundColor: "rgba(0,75,147,0.85)",
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    usePointStyle: true,
                    callbacks: {
                        label: (ctx) => "Vendas: " + formatCurrencyBRL(ctx.parsed.y || 0),
                    },
                },
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { callback: (val) => formatCurrencyBRL(val) },
                },
            },
        },
    });
}

export function buildSalesChartLigacao(salesByRep) {
    const canvas = document.getElementById("salesChartLigacao");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const labels = Object.keys(salesByRep).sort((a, b) => a.localeCompare(b, "pt-BR"));
    const data = labels.map((rep) => salesByRep[rep]);

    if (charts.salesChartLigacao) charts.salesChartLigacao.destroy();

    charts.salesChartLigacao = new window.Chart(ctx, {
        type: "bar",
        data: {
            labels,
            datasets: [
                {
                    label: "Vendas (Ligação) (R$)",
                    data,
                    borderWidth: 1.5,
                    borderRadius: 8,
                    backgroundColor: "rgba(13,148,136,0.85)",
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    usePointStyle: true,
                    callbacks: {
                        label: (ctx) => "Vendas: " + formatCurrencyBRL(ctx.parsed.y || 0),
                    },
                },
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { callback: (val) => formatCurrencyBRL(val) },
                },
            },
        },
    });
}

export function buildAvgVisitsChartVisita(avgVisitsByRep) {
    const canvas = document.getElementById("avgVisitsChartVisita");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const labels = Object.keys(avgVisitsByRep).sort((a, b) => a.localeCompare(b, "pt-BR"));
    const data = labels.map((rep) => avgVisitsByRep[rep]);

    if (charts.avgVisitsChartVisita) charts.avgVisitsChartVisita.destroy();

    charts.avgVisitsChartVisita = new window.Chart(ctx, {
        type: "bar",
        data: {
            labels,
            datasets: [
                {
                    label: "Média/dia (Visita)",
                    data,
                    borderWidth: 1.5,
                    borderRadius: 8,
                    backgroundColor: "rgba(37,99,235,0.85)",
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { callback: (val) => formatNumber(val, 1) },
                },
            },
        },
    });
}

export function buildAvgVisitsChartLigacao(avgVisitsByRep) {
    const canvas = document.getElementById("avgVisitsChartLigacao");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const labels = Object.keys(avgVisitsByRep).sort((a, b) => a.localeCompare(b, "pt-BR"));
    const data = labels.map((rep) => avgVisitsByRep[rep]);

    if (charts.avgVisitsChartLigacao) charts.avgVisitsChartLigacao.destroy();

    charts.avgVisitsChartLigacao = new window.Chart(ctx, {
        type: "bar",
        data: {
            labels,
            datasets: [
                {
                    label: "Média/dia (Ligação)",
                    data,
                    borderWidth: 1.5,
                    borderRadius: 8,
                    backgroundColor: "rgba(20,184,166,0.85)",
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { callback: (val) => formatNumber(val, 1) },
                },
            },
        },
    });
}

export function buildVisitTypeChart(typeByRep) {
    const canvas = document.getElementById("visitTypeChart");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const reps = Object.keys(typeByRep).sort((a, b) => a.localeCompare(b, "pt-BR"));
    const tiposSet = new Set();
    reps.forEach((rep) =>
        Object.keys(typeByRep[rep] || {}).forEach((t) => tiposSet.add(t))
    );
    const tipos = Array.from(tiposSet).sort();

    const baseColors = [
        "rgba(244,124,32,0.85)",
        "rgba(0,75,147,0.85)",
        "rgba(59,130,246,0.85)",
        "rgba(34,197,94,0.85)",
        "rgba(234,179,8,0.85)",
    ];

    const datasets = tipos.map((tipo, idx) => ({
        label: tipo,
        data: reps.map((rep) => typeByRep[rep][tipo] || 0),
        borderWidth: 1.1,
        borderRadius: 6,
        backgroundColor: baseColors[idx % baseColors.length],
    }));

    if (charts.visitTypeChart) charts.visitTypeChart.destroy();

    charts.visitTypeChart = new window.Chart(ctx, {
        type: "bar",
        data: { labels: reps, datasets },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: "bottom",
                    labels: { boxWidth: 10, boxHeight: 10, font: { size: 11 } },
                },
                tooltip: {
                    usePointStyle: true,
                    callbacks: {
                        label: (ctx) =>
                            `${ctx.dataset.label}: ${formatNumber(ctx.parsed.y || 0)}`,
                    },
                },
            },
            scales: {
                x: {
                    stacked: true,
                    grid: { display: false },
                    ticks: { font: { size: 10 } },
                },
                y: {
                    stacked: true,
                    beginAtZero: true,
                    grid: { color: "rgba(148,163,184,0.4)", drawBorder: false },
                    ticks: { precision: 0 },
                },
            },
        },
    });
}

export function buildWeekdayHeatmap(visitsByWeekday) {
    const container = document.getElementById("weekdayHeatmap");
    if (!container) return;
    container.innerHTML = "";

    const dayOrder = [1, 2, 3, 4, 5, 6, 0]; // Seg a Sáb, depois Dom
    const dayLabels = {
        0: "Domingo",
        1: "Segunda",
        2: "Terça",
        3: "Quarta",
        4: "Quinta",
        5: "Sexta",
        6: "Sábado"
    };

    const counts = dayOrder.map((d) =>
        visitsByWeekday && (visitsByWeekday[d] !== undefined) ? visitsByWeekday[d] : 0
    );
    const max = counts.reduce((m, v) => (v > m ? v : m), 0);

    dayOrder.forEach((dow, idx) => {
        const count = counts[idx];
        const box = document.createElement("div");
        box.className = "heatmap-day";

        let bgColor;
        if (max > 0 && count > 0) {
            const intensity = 0.15 + 0.75 * (count / max);
            bgColor = "rgba(244,124,32," + intensity.toFixed(2) + ")";
        } else {
            bgColor = "rgba(148,163,184,0.10)";
        }
        box.style.background = bgColor;

        const nameEl = document.createElement("div");
        nameEl.className = "heatmap-day-name";
        nameEl.textContent = dayLabels[dow];

        const valueEl = document.createElement("div");
        valueEl.className = "heatmap-day-value";
        if (count > 0) {
            valueEl.textContent = count + (count === 1 ? " visita" : " visitas");
        } else {
            valueEl.textContent = "Sem visitas";
        }

        box.appendChild(nameEl);
        box.appendChild(valueEl);
        container.appendChild(box);
    });
}
