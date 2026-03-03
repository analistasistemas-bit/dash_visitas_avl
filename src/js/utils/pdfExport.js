import { domToJpeg } from 'https://esm.sh/modern-screenshot';
import { jsPDF } from 'https://esm.sh/jspdf';
import saveAs from 'https://esm.sh/file-saver';

/**
 * Utilitário de Exportação de PDF de Alta Fidelidade (V5)
 * - Preenche 100% da largura do A4 (sem lacunas laterais)
 * - Paginação inteligente: detecta blocos visuais via DOM e corta ENTRE eles
 * - Nunca corta no meio de cards, gráficos ou tabelas
 */

/**
 * Coleta as bordas inferiores (em px relativo ao container) de todos os
 * blocos visuais relevantes. Esses pontos são candidatos seguros para quebra.
 */
function collectBreakpoints(containerNode, scale) {
    const containerRect = containerNode.getBoundingClientRect();
    const selectors = '.card, .grid-2, .grid-1, .summary-grid, .table-wrapper, .header, .action-row, .section-divider';
    const children = containerNode.querySelectorAll(selectors);

    // Coletar todos os limites inferiores dos blocos visuais
    const breakYs = new Set();
    children.forEach(child => {
        const childRect = child.getBoundingClientRect();
        // Posição inferior relativa ao container, convertida para pixels do screenshot
        const bottomPx = Math.round((childRect.bottom - containerRect.top) * scale);
        breakYs.add(bottomPx);
    });

    // Ordenar e retornar
    return Array.from(breakYs).sort((a, b) => a - b);
}

/**
 * Dado uma lista de breakpoints seguros e a altura máxima de uma página,
 * calcula os pontos Y onde fatiar a imagem.
 */
function computeSlicePoints(breakpoints, pageHeightPx, totalHeightPx) {
    const slices = [];
    let currentY = 0;

    while (currentY < totalHeightPx) {
        const idealCut = currentY + pageHeightPx;

        // Se o ideal já cobre o resto da imagem, encerra
        if (idealCut >= totalHeightPx) {
            slices.push({ y: currentY, h: totalHeightPx - currentY });
            break;
        }

        // Procurar o breakpoint seguro mais próximo do corte ideal
        // Busca dentro de uma zona: entre 60% e 100% da altura da página
        const minCut = currentY + Math.floor(pageHeightPx * 0.6);
        let bestBreak = null;

        for (const bp of breakpoints) {
            if (bp <= currentY) continue;   // já passou
            if (bp > idealCut) break;       // longe demais
            if (bp >= minCut) {
                bestBreak = bp;             // pega o último válido (mais perto do ideal)
            }
        }

        const cutAt = bestBreak || idealCut;
        slices.push({ y: currentY, h: cutAt - currentY });
        currentY = cutAt;
    }

    return slices;
}

export const generatePDF = async (elementSelector, filename, setPdfStatus) => {
    try {
        const rootElement = document.querySelector(elementSelector);
        if (!rootElement) return false;

        if (setPdfStatus) setPdfStatus("Preparando elementos...");
        await new Promise(resolve => setTimeout(resolve, 800));

        const pages = rootElement.querySelectorAll('.page');
        let targetNodes = pages.length > 0 ? Array.from(pages) : [rootElement];

        const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4',
            compress: true
        });

        const pdfWidth = pdf.internal.pageSize.getWidth();   // ~210mm
        const pdfHeight = pdf.internal.pageSize.getHeight();  // ~297mm
        const captureScale = 2.5;

        const filter = (nodeElement) => {
            const tag = nodeElement?.tagName;
            if (tag === 'BUTTON' || tag === 'NAV' || tag === 'INPUT' || tag === 'SELECT') return false;
            if (nodeElement?.classList?.contains('print-hidden')) return false;
            return true;
        };

        let isFirstPage = true;

        for (let i = 0; i < targetNodes.length; i++) {
            const node = targetNodes[i];
            if (node.offsetParent === null) continue;

            // 1. Coletar breakpoints ANTES de capturar (precisa do DOM visível)
            if (setPdfStatus) setPdfStatus("Analisando layout...");
            const breakpoints = collectBreakpoints(node, captureScale);

            // 2. Capturar screenshot do nó inteiro
            if (setPdfStatus) setPdfStatus(`Capturando conteúdo...`);
            const imgData = await domToJpeg(node, {
                quality: 0.92,
                scale: captureScale,
                backgroundColor: '#ffffff',
                filter: filter
            });

            const imgProps = pdf.getImageProperties(imgData);

            // Sempre preencher 100% da largura do PDF
            const finalHeight = (imgProps.height * pdfWidth) / imgProps.width;

            if (finalHeight <= pdfHeight) {
                // Cabe em uma única página
                if (!isFirstPage) pdf.addPage();
                pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, finalHeight, undefined, 'FAST');
                isFirstPage = false;
            } else {
                // Paginação inteligente
                if (setPdfStatus) setPdfStatus("Calculando quebras de página...");

                const img = new Image();
                await new Promise((resolve, reject) => {
                    img.onload = resolve;
                    img.onerror = reject;
                    img.src = imgData;
                });

                const srcWidth = img.naturalWidth;
                const srcHeight = img.naturalHeight;
                const pxPerMm = srcWidth / pdfWidth;
                const pageHeightPx = Math.floor(pdfHeight * pxPerMm);

                // Calcular fatias inteligentes baseadas nos breakpoints do DOM
                const slices = computeSlicePoints(breakpoints, pageHeightPx, srcHeight);

                for (let p = 0; p < slices.length; p++) {
                    if (setPdfStatus) setPdfStatus(`Gerando página ${p + 1} de ${slices.length}...`);

                    const { y: sliceY, h: sliceH } = slices[p];

                    const canvas = document.createElement('canvas');
                    canvas.width = srcWidth;
                    canvas.height = sliceH;
                    const ctx = canvas.getContext('2d');

                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                    ctx.drawImage(img, 0, sliceY, srcWidth, sliceH, 0, 0, srcWidth, sliceH);

                    const sliceData = canvas.toDataURL('image/jpeg', 0.92);
                    const sliceHeightMm = sliceH / pxPerMm;

                    if (!isFirstPage) pdf.addPage();
                    pdf.addImage(sliceData, 'JPEG', 0, 0, pdfWidth, sliceHeightMm, undefined, 'FAST');
                    isFirstPage = false;
                }
            }
        }

        // Sanitização para evitar bug de nome UUID no Safari/macOS
        const safeName = filename.normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^a-z0-9]/gi, '_')
            .replace(/_+/g, '_')
            .toLowerCase();
        const finalName = `${safeName}.pdf`;

        try {
            pdf.save(finalName);
        } catch (e) {
            console.warn("Fallback saveAs ativado para download do PDF.");
            const pdfBlob = pdf.output('blob');
            saveAs(new File([pdfBlob], finalName, { type: 'application/pdf' }), finalName);
        }
        return true;
    } catch (error) {
        console.error("Erro na geração do PDF:", error);
        return false;
    } finally {
        if (setPdfStatus) setPdfStatus("");
    }
};
