/**
 * Serviço de processamento de arquivos Excel (SheetJS)
 */
import { state } from '../state.js';
import { parseExcelDateHoraToDateString, normalizeRepName } from '../utils/utils.js';

export function handleFileImport(file, onComplete) {
    const reader = new FileReader();
    const fileName = file.name || "";
    state.currentFileName = fileName;

    reader.onload = function (evt) {
        try {
            const data = evt.target.result;

            if (!window.XLSX) {
                throw new Error("Biblioteca SheetJS (XLSX) não foi carregada. Verifique sua conexão com a internet.");
            }

            // Usando array por ser mais robusto que binary string
            const workbook = window.XLSX.read(data, { type: "array" });
            console.log("Workbook carregado com sucesso:", workbook.SheetNames);

            const processSheet = (sheetName) => {
                const sheet = workbook.Sheets[sheetName];
                if (!sheet) {
                    console.warn(`Aba "${sheetName}" não encontrada na planilha.`);
                    return [];
                }

                const raw = window.XLSX.utils.sheet_to_json(sheet, { defval: null });
                console.log(`Processando aba "${sheetName}": ${raw.length} linhas encontradas.`);

                raw.forEach((row, idx) => {
                    // Tenta encontrar a coluna de data de forma flexível caso "Data/Hora" falhe
                    const dateVal = row["Data/Hora"] || row["Data"] || row["Date"] || row["DATE"];
                    row.Data = parseExcelDateHoraToDateString(dateVal);
                });
                return raw;
            };

            state.checkinsRaw = processSheet("Check-ins");
            state.compradosRaw = processSheet("Comprados");
            state.faltasRaw = processSheet("Em Falta");
            state.divergenciasRaw = processSheet("Divergencia");
            state.observacoesRaw = processSheet("Observação");

            if (onComplete) onComplete(fileName);
        } catch (error) {
            console.error("Erro ao processar planilha:", error);
            alert("Erro ao ler o arquivo: " + error.message);
        }
    };

    reader.onerror = function (err) {
        console.error("Erro no FileReader:", err);
        alert("Erro ao ler o arquivo do disco.");
    };

    reader.readAsArrayBuffer(file);
}

export function exportVisitasTratadas(rows, fileName) {
    const wb = window.XLSX.utils.book_new();
    const ws = window.XLSX.utils.json_to_sheet(rows);
    window.XLSX.utils.book_append_sheet(wb, ws, "Visitas");
    window.XLSX.writeFile(wb, fileName);
}

export function exportGenericSheet(rows, sheetName, fileName) {
    const wb = window.XLSX.utils.book_new();
    const ws = window.XLSX.utils.json_to_sheet(rows);
    window.XLSX.utils.book_append_sheet(wb, ws, sheetName);
    window.XLSX.writeFile(wb, fileName);
}
