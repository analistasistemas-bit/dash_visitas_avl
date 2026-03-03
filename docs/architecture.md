# Arquitetura do Projeto 🏗️

Este documento descreve as decisões arquiteturais e a organização técnica do Dashboard AVIL.

## 📐 Estrutura de Pastas

O projeto segue um padrão modular para separar responsabilidades de UI, lógica de negócio e utilitários.

```text
/
├── index.html          # Entry point visual (HTML estrutural)
├── README.md           # Visão geral do projeto
├── src/
│   ├── css/            # Estilos centralizados (styles.css)
│   └── js/
│       ├── app.js      # Orquestrador (inicialização e eventos)
│       ├── state.js    # Gerenciador de estado (Single Source of Truth)
│       ├── components/ # Componentes puramente visuais (Gráficos, Tabelas, Modais)
│       ├── services/   # Lógica pesada (Processamento Excel, Cálculos de KPI)
│       └── utils/      # Helpers genéricos (Formatadores de data/moeda)
└── docs/               # Documentação detalhada
```

## 🔄 Fluxo de Dados

A aplicação funciona de forma reativa aos dados importados via Excel:

1. **Importação**: O `app.js` captura o evento do `fileInput` e chama o `ExcelService`.
2. **Processamento**: O `ExcelService` lê o arquivo, sanitiza os dados e os armazena no `state.js`.
3. **Cálculo**: O `DataService` consome os dados brutos do estado e gera estruturas processadas (somas, médias, agrupamentos por representante).
4. **Renderização**: Os componentes (ex: `chartComponent`) recebem os dados processados e atualizam a UI via `DOM`.

## 🧠 Gerenciamento de Estado (`state.js`)

Utilizamos uma abordagem de **Estado Centralizado** para garantir que diferentes partes da aplicação (como filtros e gráficos) operem sobre a mesma base de dados.

- **`state.dataRaw`**: Dados brutos convertidos diretamente do Excel.
- **`state.compradosRaw`**: Subconjunto de dados de vendas.
- **`state.currentRep`**: Representante selecionado no filtro global.

## 模块 Componentização

- **`chartComponent.js`**: Gerencia instâncias do `Chart.js`. Possui lógica de `.destroy()` para evitar vazamentos de memória e sobreposição de gráficos ao atualizar dados.
- **`tableComponent.js`**: Constrói tabelas dinâmicas a partir de modelos de linhas (rows).
- **`modalComponent.js`**: Gerencia o ciclo de vida do modal de detalhes de vendas, incluindo lógica de ordenação de colunas.

## 🛠️ Princípios de Design

1. **Vanilla First**: Evitamos frameworks pesados (React/Vue) para manter a aplicação leve e sem necessidade de build-step.
2. **Separação de Preocupações (SoC)**: Lógica de cálculo (DataService) nunca manipula o DOM; Componentes de UI nunca fazem cálculos complexos.
3. **Formatadores Unificados**: Todos os valores (R$, Números, Datas) passam pelo `utils.js` para garantir consistência visual em todo o painel.
