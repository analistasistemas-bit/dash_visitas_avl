# Guia de Desenvolvimento 🛠️

Este guia contém as instruções técnicas necessárias para desenvolvedores que desejam manter ou evoluir este Dashboard.

## 🛠️ Ambiente de Desenvolvimento

Como o projeto utiliza **Pure JavaScript (Vanilla)** e **ES6 Modules**, é obrigatório o uso de um servidor local para desenvolvimento.

### Requisitos:
- Navegador moderno (Chrome, Edge ou Firefox recomendados).
- Editor de código (VS Code recomendado).
- Servidor local (Live Server ou Python).

### Comandos Úteis:

**Rodar servidor local (Python):**
```bash
python3 -m http.server 8000
```

**Verificar erros de sintaxe (Linting):**
Se você tiver ferramentas de linting configuradas, procure por arquivos `.js` dentro de `src/js/`.

## 🎨 Padrões de Código

### 1. Declarações de Funções
Sempre exporte funções utilizando `export` nomeado para facilitar a rastreabilidade:
```javascript
export function minhaFuncao() { ... }
```

### 2. Estilização (CSS)
Utilizamos **Variáveis CSS** para garantir consistência entre os temas Light e Dark. Ao adicionar novos elementos, prefira usar os tokens existentes:
```css
.meu-elemento {
    background-color: var(--card-bg);
    color: var(--text-main);
}
```

### 3. Gerenciamento de Gráficos
Ao criar um novo gráfico no `chartComponent.js`, certifique-se de adicioná-lo ao objeto `charts` no topo do arquivo e implementar a lógica de destruição:
```javascript
if (charts.nomeDoGrafico) charts.nomeDoGrafico.destroy();
charts.nomeDoGrafico = new window.Chart(ctx, { ... });
```

## 📦 Gerenciamento de Dependências

Dependências são carregadas via CDN para simplificar a infraestrutura. Caso precise atualizar uma versão:
1. Localize o `<script>` no `index.html`.
2. Substitua a URL pela versão desejada.

**Bibliotecas Atuais:**
- **Chart.js**: Renderização de gráficos.
- **XLSX (SheetJS)**: Parsing e exportação de Excel.
- **Remix Icon**: Conjunto de ícones vetoriais.

## 🧪 Como Testar Mudanças

1. Faça a alteração no código.
2. Certifique-se de que o servidor local está rodando.
3. Recarregue o navegador com `Ctrl+F5` (ou `Cmd+Shift+R`) para limpar o cache.
4. Importe a planilha de teste padrão (`docs/planilha/...`) para validar os cálculos.
