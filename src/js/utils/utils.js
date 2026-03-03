/**
 * Utilitários gerais para o Dashboard AVIL
 */

export function normalizeRepName(name) {
    return ((name ?? "") + "").trim().toUpperCase();
}

export function formatCurrencyBRL(value) {
    if (!isFinite(value)) return "-";
    return value.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
        minimumFractionDigits: 2,
    });
}

export function formatNumber(value, decimals = 0) {
    if (!isFinite(value)) return "-";
    return value.toLocaleString("pt-BR", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    });
}

export function classifyTipoContato(tipoRaw) {
    const raw = ((tipoRaw ?? "") + "").trim();
    if (!raw) return "VISITA";
    let t = raw.toUpperCase();
    if (t.normalize) {
        t = t.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    }
    if (t.includes("LIGACAO")) {
        return "LIGACAO";
    }
    return "VISITA";
}

export function parseExcelDateHoraToDateString(dh) {
    if (!dh) return null;

    // Se já for um objeto Date
    if (dh instanceof Date && !isNaN(dh)) {
        return toISODateKey(dh);
    }

    // Se for número (serial do Excel)
    if (typeof dh === "number") {
        const d = new Date(Math.round((dh - 25569) * 864e5));
        return toISODateKey(d);
    }

    const s = String(dh).trim();
    if (!s) return null;

    // Tenta DD/MM/YYYY HH:MM
    const parts = s.split(/[ /-]/);
    if (parts.length >= 3) {
        const dia = parseInt(parts[0], 10);
        const mes = parseInt(parts[1], 10) - 1;
        let ano = parseInt(parts[2], 10);
        if (ano < 100) ano += 2000;
        const d = new Date(ano, mes, dia);
        if (!isNaN(d)) return toISODateKey(d);
    }

    // Fallback final
    const d3 = new Date(s);
    if (!isNaN(d3)) return toISODateKey(d3);

    return null;
}

export function toISODateKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

export function getBrazilNationalHolidays(year) {
    // Simplificado para os fixos + variáveis básicas
    const h = new Set();
    const f = (m, d) => h.add(`${year}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`);

    f(1, 1);   // Ano Novo
    f(4, 21);  // Tiradentes
    f(5, 1);   // Trabalho
    f(9, 7);   // Independência
    f(10, 12); // Padroeira
    f(11, 2);  // Finados
    f(11, 15); // República
    f(11, 20); // Zumbi
    f(12, 25); // Natal

    // Páscoa (Carnaval / Sexta Paixão / Corpus)
    const pascoa = calculateEaster(year);
    const addDays = (d, n) => {
        const res = new Date(d);
        res.setDate(res.getDate() + n);
        return toISODateKey(res);
    };

    h.add(addDays(pascoa, -47)); // Terça Carnaval
    h.add(addDays(pascoa, -2));  // Sexta Paixão
    h.add(addDays(pascoa, 60));  // Corpus Christi

    return h;
}

function calculateEaster(year) {
    const a = year % 19;
    const b = Math.floor(year / 100);
    const c = year % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31);
    const day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(year, month - 1, day);
}

export function parseDateBRToDateObj(str) {
    if (!str) return null;
    // Tenta formato YYYY-MM-DD (ISO)
    if (str.includes("-") && str.indexOf("-") === 4) {
        const parts = str.split("-");
        return new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    }
    // Tenta formato DD/MM/YYYY
    const parts = str.split(/[\/\-]/);
    if (parts.length < 3) return null;
    const dia = parseInt(parts[0], 10);
    const mes = parseInt(parts[1], 10);
    const ano = parseInt(parts[2], 10);
    if (!dia || !mes || !ano) return null;
    return new Date(ano, mes - 1, dia);
}

export function isWeekend(dateKey) {
    const d = new Date(dateKey + "T12:00:00");
    const dow = d.getDay();
    return dow === 0 || dow === 6;
}
