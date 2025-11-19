# Copilot Instructions - DETRAN-DF Folha de Frequência

## Visão Geral do Projeto
Aplicação Vue 3 + TypeScript para gerar folhas de frequência do DETRAN-DF. Sistema single-page que:
- Calcula automaticamente dias úteis (seg-sex) de qualquer mês/ano
- Permite entrada de dados de frequência com navegação por teclado (setas/Enter)
- Exporta PDFs multi-página formatados (jsPDF + autoTable)
- Inclui tabelas de extrato e movimento mensal
- **Tech Stack**: Vue 3.2, TypeScript 5.6, jsPDF 3.0, jsPDF-autoTable 5.0

## Arquitetura e Estrutura

### Componentes Principais (Hierarquia)
```
App.vue (Composition API)
├── BemVindo.vue (header estático)
└── FolhaDeFrequencia.vue (Options API - state manager)
    ├── CabecalhoForm.vue (8 campos + cálculo dias úteis)
    ├── TabelaFrequencia.vue (3 tabelas: frequência + extrato + movimento)
    └── GerarPdfButton.vue (validação + PDF de 2 páginas)
```

### Fluxo de Dados Crítico (Props/Emits - Sem Pinia/Router)
1. **Input mês/ano** → `CabecalhoForm` (input type="month" → formato `MM/YYYY`)
2. **Cálculo dias úteis** → `calcularDiasUteis()` emite `@update:diasUteis` com array `[1, 2, 3, 6, 7, ...]`
3. **Ajuste dinâmico** → `FolhaDeFrequencia.atualizarDiasUteis()` recebe array e ajusta `frequencia[]` (push/splice)
4. **Renderização tabela** → `TabelaFrequencia` renderiza APENAS linhas de dias úteis (não todos os 31 dias)
5. **Sincronização refs** → `ref="tabelaFrequenciaRef"` permite `FolhaDeFrequencia` acessar `extratoData`/`movimentoData` via `syncTabelaData()`
6. **Geração PDF** → Mapeia dados úteis para TODOS os dias (1-31), fins de semana ficam cinza e vazios

## Convenções Específicas

### Formato de Data
- **Input HTML**: `<input type="month">` (formato `YYYY-MM`)
- **Storage interno**: `"MM/YYYY"` (ex: `"11/2025"`)
- **Conversão bidirecional**: `mesAnoParaInput()` em `CabecalhoForm.vue` transforma `MM/YYYY` ↔ `YYYY-MM`

### Cálculo de Dias Úteis (CRÍTICO)
- **Lógica**: `calcularDiasUteis(ano, mes)` em `CabecalhoForm.vue` filtra apenas seg-sex (diaSemana >= 1 && diaSemana <= 5)
- **Emissão**: Emite `@update:diasUteis` com objeto `{ total: number, dias: number[] }`
- **Recepção**: `FolhaDeFrequencia.atualizarDiasUteis()` recebe array e ajusta `frequencia[]` dinamicamente
- **Mapeamento UI→PDF**: UI mostra APENAS dias úteis; PDF mostra TODOS os dias (1-31) com fins de semana em cinza
- **Extensão futura**: Para feriados, adicionar array de datas fixas e filtrar em `calcularDiasUteis()`

### Navegação por Teclado (CRÍTICO)
Implementado em **todos inputs** via `@keydown="handleKeyNavigation"`:
- **ArrowRight**: Move para célula/campo à direita
- **ArrowLeft**: Move para célula/campo à esquerda
- **ArrowDown**: Move para célula/campo abaixo
- **ArrowUp**: Move para célula/campo acima
- **Enter**: Move para célula/campo abaixo (mesmo que ArrowDown)
- **Implementação dual**:
  - `CabecalhoForm.vue`: `event.target.closest('.campo-cabecalho')` + busca `input` em divs irmãos
  - `TabelaFrequencia.vue`: `event.target.closest('td')` + navegação por células (`td.nextElementSibling`, `tr.nextElementSibling`, etc.)
- **Auto-select**: `nextInput.select()` após `focus()` para substituição rápida de valores
- **IMPORTANTE**: Setas sempre navegam entre células, não editam caracteres dentro dos inputs (design para entrada rápida de dados)
- **Prevent Default**: `event.preventDefault()` crucial para bloquear comportamento padrão do navegador

### Estado Reativo (Sem Stores)
- **Router**: Vazio (`router/index.ts` com array `[]`) - SPA de página única
- **Pinia**: Instalada mas não usada (`stores/` vazio)
- **Gerenciamento de estado**: 100% via props/emits entre componentes
  - Props downstream: `:cabecalho`, `:frequencia`, `:diasUteis`, `:extratoData`, `:movimentoData`
  - v-model bidirecional: `v-model:observacoes`, `v-model:assinaturas`
  - Template refs: `ref="tabelaFrequenciaRef"` para acesso a dados de componente filho
- **Sincronização pai-filho**: `FolhaDeFrequencia.syncTabelaData()` acessa `extratoData`/`movimentoData` do filho `TabelaFrequencia` via `this.$refs.tabelaFrequenciaRef`

### Estrutura de Dados (TypeScript Inline)
```typescript
// FolhaDeFrequencia.vue - 1 item por dia útil (não todos os dias do mês)
frequencia: Array<{
  entrada1: string,    // Formato "HH:MM" de input type="time"
  saida1: string,
  entrada2: string,
  saida2: string,
  codigo: string,      // Código de ocorrência
  assinatura: string   // Reutilizado em 4 colunas de assinatura
}>

// CabecalhoForm.vue - 8 campos obrigatórios
cabecalho: {
  matricula: string,
  referencia: string,  // "MM/YYYY"
  nome: string,
  carga: string,       // Carga horária mensal
  cargo: string,
  funcao: string,
  ua: string,
  lotacao: string
}

// Dias úteis - array de números do dia do mês
diasUteis: number[]  // Ex: [1, 2, 3, 6, 7, 8, 9, 10, 13, 14, ...]

// Tabelas auxiliares (7 linhas fixas)
extratoData: string[][]      // 7x7 (CÓD, DESCRIÇÃO, UA, LOTAÇÃO, PRAZO, FREQ., SALDO)
movimentoData: string[][]    // 7x9 (OPR, CÓD.OCOR., UA, LOTAÇÃO, TP, PRAZO, FREQ., DIA INI., DIA FIM)
```

### Geração de PDF
- **Logo**: Importado como `import logo from "@/assets/images/img.png"`
- **Layout**: Portrait A4, 2 páginas (frequência + extrato/movimento)
- **Dias úteis vs todos**: Tabela no PDF inclui TODOS os dias (1-31), fins de semana ficam vazios
- **Mapeamento**: `dadosPorDia[dia]` mapeia dia do mês → dados de frequência
- **Validação obrigatória**: Todos os 8 campos de cabeçalho devem estar preenchidos antes de gerar PDF (alert se faltar)
- **Weekend styling**: `didParseCell` callback aplica `fillColor: [169, 169, 169]` (cinza) em sábados/domingos via `isFimDeSemana` flag
- **Estrutura 2 páginas**:
  - Página 1: Logo DETRAN + cabeçalho + tabela 31 dias + observações + nota de rodapé
  - Página 2: Cabeçalho resumido + tabela extrato (7 linhas) + tabela movimento (7 linhas) + assinaturas + códigos/descrições

## Comandos de Desenvolvimento

```bash
npm install          # Instalar dependências
npm run serve        # Dev server (porta padrão 8080)
npm run build        # Build para produção
npm run lint         # ESLint

# Windows (cmd.exe)
npm install
npm run serve
```

## Workflows Críticos

### Ciclo Completo de Uso
1. **Usuário preenche cabeçalho** → Muda campo "Referência" (mês/ano)
2. **CabecalhoForm.calcularDiasUteis()** → Calcula dias úteis (seg-sex) e emite `@update:diasUteis`
3. **FolhaDeFrequencia.atualizarDiasUteis()** → Recebe array de dias úteis e ajusta `frequencia[]` (push/splice para ter exatamente 1 linha por dia útil)
4. **TabelaFrequencia** → Renderiza apenas linhas de dias úteis (não todos os 31 dias do mês)
5. **Usuário preenche dados** → Pode usar navegação por teclado ou botões de preenchimento em massa
6. **GerarPdfButton.gerarPdf()** → Valida campos obrigatórios, mapeia dias úteis para TODOS os dias (1-31), fins de semana ficam cinza e vazios
7. **PDF gerado** → 2 páginas com todos os dados (frequência + extrato + movimento)

### Sincronização de Dados Pai-Filho
- **FolhaDeFrequencia** (pai) passa props para **TabelaFrequencia** (filho)
- **TabelaFrequencia** mantém `extratoData` e `movimentoData` em seu próprio estado (ref)
- **FolhaDeFrequencia** acessa esses dados via `this.$refs.tabelaFrequenciaRef.extratoData`
- **syncTabelaData()** chamado em `mounted()` e `updated()` para sincronizar dados do filho com o pai
- **GerarPdfButton** recebe dados já sincronizados via props de **FolhaDeFrequencia**

## Padrões de Código

### Vue Components (IMPORTANTE - API Mista)
- **TabelaFrequencia.vue**: Usa Composition API (`<script lang="ts">` + `defineComponent` + `setup()`)
- **FolhaDeFrequencia.vue e CabecalhoForm.vue**: Usam Options API (`<script>` com `data()`, `methods`, `mounted`)
- **App.vue**: Usa `<script setup lang="ts">` (Composition API simplificada)
- **GerarPdfButton.vue**: Usa Options API pura
- Declarar emits explicitamente: `emits: ["update:diasUteis"]` (Options) ou no segundo param de `setup(props, { emit })` (Composition)
- TypeScript usado com estruturas inline, sem interfaces complexas (exceto `FrequenciaItem` em TabelaFrequencia)

### Manipulação de Arrays Dinâmicos
Ao ajustar `frequencia[]` baseado em `diasUteis`:
```javascript
// Em FolhaDeFrequencia.vue - adicionar dias
for (let i = frequenciaAtual; i < dias; i++) {
  this.frequencia.push({ entrada1: "", saida1: "", ... });
}
// Remover dias
this.frequencia.splice(dias);
```

### Logs de Debug
Console.logs ativos em `CabecalhoForm.calcularDiasUteis()` e `FolhaDeFrequencia.atualizarFrequencia()` - manter para troubleshooting.

### Debugging Comum
- **Dias úteis não atualizando**: Verificar console logs em `calcularDiasUteis()` para ver cálculo
- **Tabela não sincronizando**: Verificar se `syncTabelaData()` está sendo chamado em `mounted()` e `updated()`
- **PDF com dados faltando**: Validar que `extratoData`/`movimentoData` foram sincronizados antes de `gerarPdf()`
- **Navegação de teclado não funciona**: Confirmar `@keydown="handleKeyNavigation"` em todos inputs e `event.preventDefault()` nas teclas

## Dependências Importantes
- **jsPDF + autoTable**: Geração de PDF (ver `GerarPdfButton.vue`)
- **FontAwesome**: Configurado em `font-awesome.ts` mas não usado nos componentes principais
- **Pinia**: Instalada mas não utilizada
- **Vue Router**: Configurado mas rotas vazias (SPA de página única)

## Notas de Estilo
- CSS scoped em componentes individuais
- Grid layout responsivo em `CabecalhoForm` (min 250px colunas)
- Classes utilitárias: `.tabela-wrapper`, `.actions`, `.observacoes`
- Cores institucionais DETRAN-DF no PDF

## Funcionalidades de Produtividade

### Preenchimento em Massa (TabelaFrequencia.vue)
- **Input de horário**: Campo `<input type="time" v-model="horario">` permite definir horário padrão
- **Botões de ação**: 4 botões para preencher coluna inteira (Entrada 1/2, Saída 1/2)
- **Função**: `completeTable(coluna: keyof FrequenciaItem)` itera `props.frequencia` e aplica `horario.value` em todos os registros
- **Validação**: Alert se `horario.value` estiver vazio antes de preencher
- **Limpar**: Botão "Limpar Tabela" com confirmação via `confirm()` zera todos os campos de frequência (entrada1, saida1, entrada2, saida2, codigo, assinatura)

## Ao Adicionar Funcionalidades
- Novos campos de cabecalho: adicionar em `labels` de `CabecalhoForm.vue`
- Modificar colunas da tabela: sincronizar thead em `TabelaFrequencia.vue` e autoTable em `GerarPdfButton.vue`
- Validação de datas: extender `calcularDiasUteis()` para feriados (atualmente só filtra seg-sex)
- **Adicionar feriados**: Criar array de feriados nacionais/locais e filtrar em `calcularDiasUteis()` além dos fins de semana
- **Novas tabelas auxiliares**: Seguir padrão de 7 linhas fixas (extrato/movimento) com estrutura `Array<string[]>`
