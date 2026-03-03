/**
 * Serviço de Tratamento e Cálculo de Dados
 */
import { state } from '../state.js';
import {
    normalizeRepName,
    classifyTipoContato,
    parseDateBRToDateObj,
    getBrazilNationalHolidays,
    toISODateKey,
    formatNumber,
    formatCurrencyBRL
} from '../utils/utils.js';

export function filterByRep(repValue, arr) {
    if (!repValue || repValue === "__ALL__") return arr;
    return arr.filter((r) => normalizeRepName(r.Representante) === repValue);
}

export { normalizeRepName };

export function getUniqueRepresentantes() {
    const repsSet = new Set();
    state.checkinsRaw.forEach((row) => {
        const name = normalizeRepName(row.Representante);
        if (name) repsSet.add(name);
    });
    return Array.from(repsSet).sort((a, b) => a.localeCompare(b, "pt-BR"));
}

export function computeVisitsData(repValue) {
    const filtered = filterByRep(repValue, state.checkinsRaw);

    const visitSet = new Set();
    filtered.forEach((row) => {
        const rep = normalizeRepName(row.Representante);
        const cliente = ((row.Cliente ?? "") + "").trim();
        const data = row.Data || row["Data/Hora"] || row["Data"] || "";
        if (!rep || !cliente || !data) return;
        visitSet.add([rep, cliente, data].join("||"));
    });

    const visitsByRep = {};
    const visitsByRepDay = {};
    const visitsByWeekday = {};

    visitSet.forEach((key) => {
        const [rep, , dataStr] = key.split("||");
        visitsByRep[rep] = (visitsByRep[rep] || 0) + 1;
        const rdKey = rep + "||" + dataStr;
        visitsByRepDay[rdKey] = (visitsByRepDay[rdKey] || 0) + 1;

        const dObj = parseDateBRToDateObj(dataStr);
        if (dObj) {
            const dow = dObj.getDay(); // 0=Dom, 1=Seg, ..., 6=Sab
            visitsByWeekday[dow] = (visitsByWeekday[dow] || 0) + 1;
        }
    });

    const avgVisitsByRep = {};
    const daysCountByRep = {};

    Object.keys(visitsByRepDay).forEach((rdKey) => {
        const [rep] = rdKey.split("||");
        daysCountByRep[rep] = (daysCountByRep[rep] || 0) + 1;
        avgVisitsByRep[rep] = (avgVisitsByRep[rep] || 0) + visitsByRepDay[rdKey];
    });

    const businessDays = getBusinessDaysFromCheckins();

    if (businessDays && businessDays > 0) {
        Object.keys(visitsByRep).forEach((rep) => {
            avgVisitsByRep[rep] = visitsByRep[rep] / businessDays;
        });
    } else {
        Object.keys(avgVisitsByRep).forEach((rep) => {
            const days = daysCountByRep[rep] || 1;
            avgVisitsByRep[rep] = avgVisitsByRep[rep] / days;
        });
    }

    const totalVisits = Object.values(visitsByRep).reduce((acc, v) => acc + v, 0);

    return { visitsByRep, avgVisitsByRep, totalVisits, visitsByWeekday };
}

export function computeVisitsDataByTipo(repValue, targetTipo) {
    const filtered = filterByRep(repValue, state.checkinsRaw);
    const visitSet = new Set();

    filtered.forEach((row) => {
        const rep = normalizeRepName(row.Representante);
        const cliente = ((row.Cliente ?? "") + "").trim();
        const data = row.Data || "";
        const tipoClass = classifyTipoContato(row.Tipo);
        if (!rep || !cliente || !data) return;
        if (tipoClass !== targetTipo) return;
        visitSet.add([rep, cliente, data].join("||"));
    });

    const visitsByRep = {};
    const visitsByRepDay = {};

    visitSet.forEach((key) => {
        const [rep, , data] = key.split("||");
        visitsByRep[rep] = (visitsByRep[rep] || 0) + 1;
        const rdKey = rep + "||" + data;
        visitsByRepDay[rdKey] = (visitsByRepDay[rdKey] || 0) + 1;
    });

    const avgVisitsByRep = {};
    const daysCountByRep = {};

    Object.keys(visitsByRepDay).forEach((rdKey) => {
        const [rep] = rdKey.split("||");
        daysCountByRep[rep] = (daysCountByRep[rep] || 0) + 1;
        avgVisitsByRep[rep] = (avgVisitsByRep[rep] || 0) + visitsByRepDay[rdKey];
    });

    const businessDays = getBusinessDaysFromCheckins();

    if (businessDays && businessDays > 0) {
        Object.keys(visitsByRep).forEach((rep) => {
            avgVisitsByRep[rep] = visitsByRep[rep] / businessDays;
        });
    } else {
        Object.keys(avgVisitsByRep).forEach((rep) => {
            const days = daysCountByRep[rep] || 1;
            avgVisitsByRep[rep] = avgVisitsByRep[rep] / days;
        });
    }

    const totalVisits = Object.values(visitsByRep).reduce((acc, v) => acc + v, 0);

    return { visitsByRep, avgVisitsByRep, totalVisits };
}

export function getVisitasTratadas(repValue) {
    const filtered = filterByRep(repValue, state.checkinsRaw);
    const map = new Map();

    filtered.forEach((row) => {
        const repNorm = normalizeRepName(row.Representante);
        const cliente = ((row.Cliente ?? "") + "").trim();
        const data = row.Data || row["Data/Hora"] || "";
        if (!repNorm || !cliente || !data) return;
        const key = repNorm + "||" + cliente + "||" + data;
        if (!map.has(key)) {
            map.set(key, {
                Representante: repNorm,
                Cliente: cliente,
                Data: data,
                Tipo: row.Tipo || ""
            });
        }
    });

    return Array.from(map.values());
}

export function computeSalesByRep(repValue) {
    const filtered = filterByRep(repValue, state.compradosRaw);
    const salesByRep = {};
    filtered.forEach((row) => {
        const rep = normalizeRepName(row.Representante);
        if (!rep) return;
        const total = Number(row.Total) || 0;
        salesByRep[rep] = (salesByRep[rep] || 0) + total;
    });
    return salesByRep;
}

export function computeSalesByRepByTipo(repValue, targetTipo) {
    const filtered = filterByRep(repValue, state.compradosRaw);
    const salesByRep = {};
    filtered.forEach((row) => {
        const tipoClass = classifyTipoContato(row.Tipo);
        if (tipoClass !== targetTipo) return;
        const rep = normalizeRepName(row.Representante);
        if (!rep) return;
        const total = Number(row.Total) || 0;
        salesByRep[rep] = (salesByRep[rep] || 0) + total;
    });
    return salesByRep;
}

export function computeVisitTypeByRep(repValue) {
    const filtered = filterByRep(repValue, state.checkinsRaw);
    const typeSet = new Set();

    filtered.forEach((row) => {
        const rep = normalizeRepName(row.Representante);
        const cliente = ((row.Cliente ?? "") + "").trim();
        const data = row.Data || "";
        const tipo = row.Tipo || "N/D";
        if (!rep || !cliente || !data) return;
        typeSet.add([rep, cliente, data, tipo].join("||"));
    });

    const typeByRep = {};
    typeSet.forEach((key) => {
        const [rep, , , tipo] = key.split("||");
        if (!typeByRep[rep]) typeByRep[rep] = {};
        typeByRep[rep][tipo] = (typeByRep[rep][tipo] || 0) + 1;
    });

    return typeByRep;
}

export function computeKpis(repValue) {
    const visitsData = computeVisitsData(repValue);
    const salesByRep = computeSalesByRep(repValue);
    const faltasFiltered = getFilteredFaltas(repValue);

    const totalSales = Object.values(salesByRep).reduce((acc, v) => acc + v, 0);
    const numReps = Object.keys(visitsData.visitsByRep).length || 1;
    const businessDays = getBusinessDaysFromCheckins() || 1;

    return {
        totalVisits: visitsData.totalVisits,
        totalSales,
        avgVisitsPerDay: (visitsData.totalVisits / businessDays) / numReps,
        missingProductsCount: faltasFiltered.length
    };
}

export function getBusinessDaysFromCheckins() {
    if (!Array.isArray(state.checkinsRaw) || state.checkinsRaw.length === 0) return null;

    let sampleDate = null;
    for (let i = 0; i < state.checkinsRaw.length; i++) {
        const dStr = state.checkinsRaw[i].Data;
        const dObj = parseDateBRToDateObj(dStr);
        if (dObj) {
            sampleDate = dObj;
            break;
        }
    }
    if (!sampleDate) return null;

    const year = sampleDate.getFullYear();
    const month = sampleDate.getMonth(); // 0-11
    const key = `${year}-${month}`;

    if (state.cachedBusinessDaysKey === key && state.cachedBusinessDaysValue != null) {
        return state.cachedBusinessDaysValue;
    }

    const holidays = getBrazilNationalHolidays(year);
    let count = 0;
    const d = new Date(year, month, 1);
    while (d.getMonth() === month) {
        const dow = d.getDay(); // 0=Domingo, 1=Seg, ... 6=Sab
        if (dow !== 0) {
            const isoKey = toISODateKey(d);
            if (!holidays.has(isoKey)) {
                count++;
            }
        }
        d.setDate(d.getDate() + 1);
    }

    state.cachedBusinessDaysKey = key;
    state.cachedBusinessDaysValue = count;
    return count;
}

export function getFilteredFaltas(repValue) {
    const base = filterByRep(repValue, state.faltasRaw).filter((row) => {
        const produto = ((row.Produto ?? "") + "").trim();
        const rep = ((row.Representante ?? "") + "").trim();
        const cliente = ((row.Cliente ?? "") + "").trim();
        const data = ((row.Data || row["Data/Hora"] || "") + "").trim();
        const qtd = row.Quantidade;
        const qtdVazia = qtd === null || qtd === undefined || qtd === "" || Number(qtd) === 0;

        if (!produto || produto === "-") return false;
        if (!rep && !cliente && !produto && qtdVazia && !data) return false;

        return true;
    });

    base.sort((a, b) =>
        normalizeRepName(a.Representante).localeCompare(
            normalizeRepName(b.Representante),
            "pt-BR"
        )
    );

    return base;
}

export function getFilteredDivergencias(repValue) {
    const base = filterByRep(repValue, state.divergenciasRaw).filter((row) => {
        const rep = ((row.Representante ?? "") + "").trim();
        const cliente = ((row.Cliente ?? "") + "").trim();
        const produto = ((row.Produto ?? "") + "").trim();
        const conc = row["Valor Concorrência"];
        const avil = row["Valor Avil"];
        const data = ((row.Data || row["Data/Hora"] || "") + "").trim();

        if (!rep && !cliente && !produto && !conc && !avil && !data) return false;
        return true;
    });

    base.sort((a, b) =>
        normalizeRepName(a.Representante).localeCompare(
            normalizeRepName(b.Representante),
            "pt-BR"
        )
    );

    return base;
}

export function computeInsights(repValue) {
    const visitsData = computeVisitsData(repValue);
    const salesByRep = computeSalesByRep(repValue);
    const faltasFiltered = getFilteredFaltas(repValue);
    const divergenciasFiltered = getFilteredDivergencias(repValue);
    const compradosFiltered = filterByRep(repValue, state.compradosRaw);

    // Representantes que mais visitam
    const repVisitEntries = Object.entries(visitsData.visitsByRep || {});
    repVisitEntries.sort((a, b) => (b[1] || 0) - (a[1] || 0));
    let repsMaisVisitamTxt = "Sem dados suficientes para calcular.";
    if (repVisitEntries.length > 0) {
        repsMaisVisitamTxt = repVisitEntries
            .slice(0, 3)
            .map(([rep, qtd], idx) => `${idx + 1}º ${rep} (${formatNumber(qtd)} visitas)`)
            .join("<br>");
    }

    // Conversão por representante (faturamento / visitas)
    const conversionArr = [];
    repVisitEntries.forEach(([rep, visits]) => {
        const sales = salesByRep[rep] || 0;
        if (visits > 0 && sales > 0) {
            conversionArr.push({
                rep,
                visits,
                sales,
                ratio: sales / visits,
            });
        }
    });
    conversionArr.sort((a, b) => b.ratio - a.ratio);

    let repsMelhorConversaoTxt =
        "Ainda não há combinação suficiente de visitas + vendas para medir conversão.";
    if (conversionArr.length > 0) {
        repsMelhorConversaoTxt = conversionArr
            .slice(0, 3)
            .map(
                (item, idx) =>
                    `${idx + 1}º ${item.rep} (${formatCurrencyBRL(item.ratio)} por visita)`
            )
            .join("<br>");
    }

    // Principais oportunidades de vendas
    let oportunidadesTxt = "Sem oportunidades claras mapeadas ainda.";
    if (repVisitEntries.length > 0 && conversionArr.length > 0) {
        const avgRatio =
            conversionArr.reduce((acc, it) => acc + it.ratio, 0) /
            conversionArr.length;
        const avgVisits =
            repVisitEntries.reduce((acc, [, v]) => acc + (v || 0), 0) /
            repVisitEntries.length;

        const oportunidades = repVisitEntries
            .map(([rep, visits]) => {
                const item = conversionArr.find((it) => it.rep === rep);
                if (!item) return null;
                if (visits >= avgVisits && item.ratio < avgRatio * 0.95) {
                    return {
                        rep,
                        visits,
                        ratio: item.ratio,
                    };
                }
                return null;
            })
            .filter(Boolean);

        if (oportunidades.length > 0) {
            oportunidadesTxt = oportunidades
                .slice(0, 3)
                .map(
                    (o) =>
                        `${o.rep} com bom volume de visitas (${formatNumber(
                            o.visits
                        )}) mas ticket médio por visita abaixo da média.`
                )
                .join(" ");
        }
    }

    // Produtos mais buscados (comprados)
    const produtosCount = {};
    compradosFiltered.forEach((row) => {
        const prod = ((row.Produto ?? "") + "").trim();
        if (!prod) return;
        produtosCount[prod] = (produtosCount[prod] || 0) + 1;
    });
    let produtosMaisBuscadosTxt =
        "Sem dados de produtos comprados neste período.";
    const produtosEntries = Object.entries(produtosCount);
    if (produtosEntries.length > 0) {
        produtosEntries.sort((a, b) => (b[1] || 0) - (a[1] || 0));
        produtosMaisBuscadosTxt = produtosEntries
            .slice(0, 3)
            .map(
                ([prod, qtd], idx) =>
                    `${idx + 1}º ${prod} (${formatNumber(qtd)} registros)`
            )
            .join("<br>");
    }

    // Produtos que mais faltam
    const faltasCount = {};
    faltasFiltered.forEach((row) => {
        const prod = ((row.Produto ?? "") + "").trim();
        if (!prod) return;
        faltasCount[prod] = (faltasCount[prod] || 0) + 1;
    });
    let produtosMaisFaltamTxt =
        "Nenhum produto em falta registrado neste período.";
    const faltasEntries = Object.entries(faltasCount);
    if (faltasEntries.length > 0) {
        faltasEntries.sort((a, b) => (b[1] || 0) - (a[1] || 0));
        produtosMaisFaltamTxt = faltasEntries
            .slice(0, 3)
            .map(
                ([prod, qtd], idx) =>
                    `${idx + 1}º ${prod} (${formatNumber(qtd)} ocorrências)`
            )
            .join("<br>");
    }

    // Produto com maior divergência de preço
    let produtoMaiorDivTxt = "Sem registros de divergência de preço.";
    if (divergenciasFiltered.length > 0) {
        let best = null;
        divergenciasFiltered.forEach((row) => {
            const valorConc = Number(row["Valor Concorrência"]) || 0;
            const valorAvil = Number(row["Valor Avil"]) || 0;
            if (!(valorConc > 0 && valorAvil > 0)) return;
            let percDiff = ((valorAvil - valorConc) / valorAvil) * 100;
            const absDiff = Math.abs(percDiff);
            if (!best || absDiff > best.absDiff) {
                best = {
                    produto: ((row.Produto ?? "") + "").trim() || "-",
                    percDiff,
                    absDiff,
                    rep: normalizeRepName(row.Representante || ""),
                    cliente: ((row.Cliente ?? "") + "").trim(),
                };
            }
        });
        if (best) {
            const sentido = best.percDiff > 0 ? "acima" : "abaixo";
            produtoMaiorDivTxt = `${best.produto} com divergência de ${formatNumber(
                best.percDiff,
                1
            )}% ${sentido} do concorrente${best.cliente ? ` (cliente ${best.cliente})` : ""
                }${best.rep ? ` – rep. ${best.rep}` : ""}`;
        }
    }

    // Resumo automático do mês
    const kpis = computeKpis(repValue);
    const repsCount = Object.keys(visitsData.visitsByRep || {}).length;

    const resumoParts = [];
    if (kpis.totalVisits > 0) {
        resumoParts.push(
            `Foram registradas ${formatNumber(
                kpis.totalVisits
            )} visitas únicas no período.`
        );
    }
    if (kpis.totalSales > 0) {
        resumoParts.push(
            `O faturamento total foi de ${formatCurrencyBRL(
                kpis.totalSales
            )}.`
        );
    }
    const repLabel = (!repValue || repValue === "__ALL__") ? "os representantes" : repValue;
    if (repsCount > 0 && kpis.avgVisitsPerDay > 0) {
        resumoParts.push(
            `Em média, ${repLabel} ${repValue === "__ALL__" ? "realizaram" : "realizou"} ${formatNumber(
                kpis.avgVisitsPerDay,
                2
            )} visitas por dia.`
        );
    }

    if (kpis.missingProductsCount > 0) {
        resumoParts.push(
            `Houve ${formatNumber(
                kpis.missingProductsCount
            )} registros de produtos em falta, indicando oportunidades de ajuste de estoque.`
        );
    }

    let resumoMesTxt = resumoParts.join(" ");
    if (!resumoMesTxt) {
        resumoMesTxt =
            "Ainda não há dados suficientes para gerar um resumo automático do período.";
    }

    return {
        oportunidadesTxt,
        repsMelhorConversaoTxt,
        repsMaisVisitamTxt,
        produtosMaisBuscadosTxt,
        produtosMaisFaltamTxt,
        produtoMaiorDivTxt,
        resumoMesTxt,
    };
}
