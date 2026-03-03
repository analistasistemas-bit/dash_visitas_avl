# Dashboard de Visitas - AVIL 📊

Esta aplicação é um painel de inteligência comercial desenvolvido para a **AVIL Tecidos e Aviamentos**. Ele permite a análise detalhada de visitas, vendas, faltas de produtos e divergências de mercado a partir de relatórios extraídos em formato Excel (.xlsx).

## 🚀 Visão Geral

O sistema processa dados brutos de planilhas e transforma em KPIs visuais e insights estratégicos, permitindo segmentação por representante e análise de tendências mensais.

### Principais Funcionalidades

- **Análise 360º**: Visão geral de visitas, vendas e ticket médio.
- **Segmentação**: Filtros dinâmicos por representante comercial.
- **Gráficos de Tendência**: Evolução diária de visitas e comparativos por tipo de contato (Presencial vs. Ligação).
- **Mapa de Calor**: Identificação dos dias da semana com maior fluxo de visitas.
- **Produtos em Falta**: Monitoramento de itens solicitados pelos clientes que não estavam em estoque.
- **Divergências de Preço**: Comparativo entre valores praticados pela AVIL e pela concorrência.
- **Modo Apresentação**: Interface limpa focada em visualização de dados para reuniões.
- **Exportação Inteligente**: Gera novos arquivos Excel limpos e tratados para cada categoria.

## 🛠️ Stack Tecnológica

- **Frontend**: HTML5, CSS3, JavaScript (ES6 Modules)
- **Gráficos**: [Chart.js](https://www.chartjs.org/)
- **Processamento de Dados**: [SheetJS (XLSX)](https://sheetjs.com/)
- **Ícones**: [Remix Icon](https://remixicon.com/)

## 📖 Documentação Detalhada

Para informações mais específicas, consulte a pasta [`docs/`](./docs/):

1. **[Arquitetura e Módulos](./docs/architecture.md)**: Detalhes sobre a organização do código e fluxo de dados.
2. **[Guia de Desenvolvimento](./docs/development.md)**: Como rodar o projeto localmente e padrões de código.
3. **[Manual do Usuário](./docs/user_guide.md)**: Guia passo a passo sobre como importar dados e interpretar os gráficos.

## 📦 Como Rodar Localmente

Devido ao uso de **Módulos JavaScript (ESM)**, a aplicação não pode ser aberta diretamente via arquivo (protocolo `file://`). É necessário um servidor local.

### Opção 1: VS Code (Live Server)
1. Instale a extensão **Live Server**.
2. Clique com o botão direito no `index.html` e selecione **"Open with Live Server"**.

### Opção 2: Python
No terminal, na raiz do projeto, execute:
```bash
python3 -m http.server 8000
```
Acesse `http://localhost:8000`.

---
Desenvolvido com foco em performance e clareza de dados para a equipe AVIL.
