/**
 * Estado global da aplicação
 */

export const state = {
    checkinsRaw: [],
    compradosRaw: [],
    faltasRaw: [],
    divergenciasRaw: [],
    observacoesRaw: [],
    currentFileName: "",
    isPresentationMode: false,

    // Cache para dias úteis
    cachedBusinessDaysKey: null,
    cachedBusinessDaysValue: null
};

export function setState(newState) {
    Object.assign(state, newState);
}
