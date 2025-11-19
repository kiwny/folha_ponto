<template>
  <div class="container">
    <!-- PÁGINA 1: FOLHA DE FREQUÊNCIA -->
    <section class="page">
      <h2 class="titulo">Folha de Frequência</h2>
      <div class="actions">
        <input
          type="time"
          v-model="horario"
          class="time-input"
          placeholder="Digite o horário"
          @blur="validarHorario($event)"
        />
        <button class="action-button" @click="completeTable('entrada1')">Preencher Entrada 1</button>
        <button class="action-button" @click="completeTable('saida1')">Preencher Saída 1</button>
        <button class="action-button" @click="completeTable('entrada2')">Preencher Entrada 2</button>
        <button class="action-button" @click="completeTable('saida2')">Preencher Saída 2</button>
        <button class="action-button clear-button" @click="clearTable">Limpar Tabela</button>
      </div>

      <!--TABELA DE FREQUÊNCIA -->
      <div class="tabela-wrapper">
        <table class="tabela-frequencia">
          <thead>
            <tr>
              <th>DIA</th>
              <th>ASSINATURA</th>
              <th>ENTRADA 1</th>
              <th>ASSINATURA</th>
              <th>SAÍDA 1</th>
              <th>ASSINATURA</th>
              <th>ENTRADA 2</th>
              <th>ASSINATURA</th>
              <th>SAÍDA 2</th>
              <th>CÓDIGO</th>
            </tr>
          </thead>
          <tbody>
          <tr v-for="(item, index) in frequencia" :key="index">
            <td>{{ diasUteis[index] ? diasUteis[index].toString().padStart(2, "0") : (index + 1).toString().padStart(2, "0") }}</td>
            <td><input type="text" v-model="frequencia[index].assinatura" @keydown="handleKeyNavigation" /></td>
            <td><input type="time" v-model="frequencia[index].entrada1" @keydown="handleKeyNavigation" @blur="validarHorario($event)" /></td>
            <td><input type="text" v-model="frequencia[index].assinatura" @keydown="handleKeyNavigation" /></td>
            <td><input type="time" v-model="frequencia[index].saida1" @keydown="handleKeyNavigation" @blur="validarHorario($event)" /></td>
            <td><input type="text" v-model="frequencia[index].assinatura" @keydown="handleKeyNavigation" /></td>
            <td><input type="time" v-model="frequencia[index].entrada2" @keydown="handleKeyNavigation" @blur="validarHorario($event)" /></td>
            <td><input type="text" v-model="frequencia[index].assinatura" @keydown="handleKeyNavigation" /></td>
            <td><input type="time" v-model="frequencia[index].saida2" @keydown="handleKeyNavigation" @blur="validarHorario($event)" /></td>
            <td><input type="text" v-model="frequencia[index].codigo" @keydown="handleKeyNavigation" /></td>
          </tr>
          </tbody>
        </table>
      </div>

      <div class="observacoes">
        <p><strong>OBSERVAÇÕES:</strong></p>
        <textarea
          id="observacao"
          :value="observacoes"
          @input="handleObservacoes"
          rows="4"
        ></textarea>
      </div>
    </section>

    <!-- PÁGINA 2: EXTRATO DA FREQUÊNCIA -->
    <section class="page">
      <header class="page-header">
        <h2>DEPARTAMENTO DE TRÂNSITO DETRAN-DF</h2>
        <div class="ref-section">
          <strong>EXTRATO DA FREQUÊNCIA, REF.:</strong>
          <input type="text" v-model="extrato.referencia" placeholder="Mês / Ano" />
        </div>
      </header>

      <table class="tabela-extrato">
        <thead>
          <tr>
            <th>CÓD</th>
            <th>DESCRIÇÃO</th>
            <th>UA</th>
            <th>LOTAÇÃO</th>
            <th>PRAZO</th>
            <th>FREQ.</th>
            <th>SALDO ANUAL</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="n in 7" :key="'extrato-' + n">
            <td><input type="text" v-model="extratoData[n - 1][0]" @keydown="handleKeyNavigation" /></td>
            <td><input type="text" v-model="extratoData[n - 1][1]" @keydown="handleKeyNavigation" /></td>
            <td><input type="text" v-model="extratoData[n - 1][2]" @keydown="handleKeyNavigation" /></td>
            <td><input type="text" v-model="extratoData[n - 1][3]" @keydown="handleKeyNavigation" /></td>
            <td><input type="text" v-model="extratoData[n - 1][4]" @keydown="handleKeyNavigation" /></td>
            <td><input type="text" v-model="extratoData[n - 1][5]" @keydown="handleKeyNavigation" /></td>
            <td><input type="text" v-model="extratoData[n - 1][6]" @keydown="handleKeyNavigation" /></td>
          </tr>
        </tbody>
      </table>

      <h3 class="subtitulo">MOVIMENTO MENSAL DA FREQUÊNCIA</h3>
      <table class="tabela-movimento">
        <thead>
          <tr>
            <th>OPR</th>
            <th>CÓD. OCOR.</th>
            <th>UA</th>
            <th>LOTAÇÃO</th>
            <th>TP</th>
            <th>PRAZO</th>
            <th>FREQ.</th>
            <th>DIA INI.</th>
            <th>DIA FIM</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="n in 7" :key="'mov-' + n">
            <td><input type="text" v-model="movimentoData[n - 1][0]" @keydown="handleKeyNavigation" /></td>
            <td><input type="text" v-model="movimentoData[n - 1][1]" @keydown="handleKeyNavigation" /></td>
            <td><input type="text" v-model="movimentoData[n - 1][2]" @keydown="handleKeyNavigation" /></td>
            <td><input type="text" v-model="movimentoData[n - 1][3]" @keydown="handleKeyNavigation" /></td>
            <td><input type="text" v-model="movimentoData[n - 1][4]" @keydown="handleKeyNavigation" /></td>
            <td><input type="text" v-model="movimentoData[n - 1][5]" @keydown="handleKeyNavigation" /></td>
            <td><input type="text" v-model="movimentoData[n - 1][6]" @keydown="handleKeyNavigation" /></td>
            <td><input type="text" v-model="movimentoData[n - 1][7]" @keydown="handleKeyNavigation" /></td>
            <td><input type="text" v-model="movimentoData[n - 1][8]" @keydown="handleKeyNavigation" /></td>
          </tr>
        </tbody>
      </table>

      <footer class="assinaturas">
        <div>
          <p>ASSINATURA E CARIMBO DO CHEFE IMEDIATO</p>
          <input
            type="text"
            :value="assinaturas.chefe"
            @input="handleAssinatura('chefe', $event)"
          />
        </div>
        <div>
          <p>ASSINATURA E CARIMBO DO SUPERIOR HIERÁRQUICO</p>
          <input
            type="text"
            :value="assinaturas.superior"
            @input="handleAssinatura('superior', $event)"
          />
        </div>
      </footer>
    </section>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref } from "vue";

interface FrequenciaItem {
  entrada1: string;
  saida1: string;
  entrada2: string;
  saida2: string;
  assinatura: string;
  codigo: string;
}

export default defineComponent({
  name: "FolhaFrequenciaCompleta",
  props: {
    frequencia: {
      type: Array as () => FrequenciaItem[],
      required: true,
    },
    diasUteis: {
      type: Array as () => number[],
      default: () => [],
    },
    observacoes: {
      type: String,
      default: "",
    },
    assinaturas: {
      type: Object as () => { chefe: string; superior: string },
      default: () => ({ chefe: "", superior: "" }),
    },
  },
  emits: ["update:observacoes", "update:assinaturas"],
  setup(props, { emit }) {
    const horario = ref("");

    function completeTable(coluna: keyof FrequenciaItem) {
      if (!horario.value) return alert("Digite um horário antes!");
      props.frequencia.forEach((f) => (f[coluna] = horario.value));
    }

    function clearTable() {
      if (!confirm("Tem certeza que deseja limpar toda a tabela?")) return;
      props.frequencia.forEach((f) => {
        f.entrada1 = "";
        f.saida1 = "";
        f.entrada2 = "";
        f.saida2 = "";
        f.codigo = "";
        f.assinatura = "";
      });
    }

    function handleObservacoes(event: Event) {
      const target = event.target as HTMLTextAreaElement;
      emit("update:observacoes", target.value);
    }

    function handleAssinatura(campo: "chefe" | "superior", event: Event) {
      const target = event.target as HTMLInputElement;
      const novasAssinaturas = { ...props.assinaturas, [campo]: target.value };
      emit("update:assinaturas", novasAssinaturas);
    }

    function validarHorario(event: Event) {
      const target = event.target as HTMLInputElement;
      const valor = target.value;
      
      if (valor && valor.includes(':')) {
        const [horas, minutos] = valor.split(':');
        const horasNum = parseInt(horas, 10);
        const minutosNum = parseInt(minutos, 10);
        
      
        if (minutosNum > 59) {
          target.value = '';
          alert('Minutos não podem ser maiores que 59!');
          return;
        }
        
        if (horasNum > 23) {
          target.value = '';
          alert('Horas não podem ser maiores que 23!');
          return;
        }
      }
    }

    function handleKeyNavigation(event: KeyboardEvent) {
      const target = event.target as HTMLInputElement;
      const td = target.closest('td');
      const tr = target.closest('tr');
      
      if (!td || !tr) return;

      let nextInput: HTMLInputElement | null = null;

      switch (event.key) {
        case 'ArrowRight':
          nextInput = td.nextElementSibling?.querySelector('input') as HTMLInputElement;
          break;
        case 'ArrowLeft':
          nextInput = td.previousElementSibling?.querySelector('input') as HTMLInputElement;
          break;
        case 'ArrowDown':
          const nextRow = tr.nextElementSibling as HTMLTableRowElement;
          if (nextRow) {
            const cellIndex = Array.from(tr.children).indexOf(td);
            nextInput = nextRow.children[cellIndex]?.querySelector('input') as HTMLInputElement;
          }
          break;
        case 'ArrowUp':
          const prevRow = tr.previousElementSibling as HTMLTableRowElement;
          if (prevRow) {
            const cellIndex = Array.from(tr.children).indexOf(td);
            nextInput = prevRow.children[cellIndex]?.querySelector('input') as HTMLInputElement;
          }
          break;
        case 'Enter':
          const nextRowEnter = tr.nextElementSibling as HTMLTableRowElement;
          if (nextRowEnter) {
            const cellIndex = Array.from(tr.children).indexOf(td);
            nextInput = nextRowEnter.children[cellIndex]?.querySelector('input') as HTMLInputElement;
          }
          event.preventDefault();
          break;
      }

      if (nextInput) {
        event.preventDefault();
        nextInput.focus();
        nextInput.select();
      }
    }

    const extrato = ref({ referencia: "" });
    const extratoData = ref(Array.from({ length: 7 }, () => ["", "", "", "", "", "", ""]));
    const movimentoData = ref(Array.from({ length: 7 }, () => ["", "", "", "", "", "", "", "", ""]));

    return {
      horario,
      completeTable,
      clearTable,
      extrato,
      extratoData,
      movimentoData,
      handleObservacoes,
      handleAssinatura,
      handleKeyNavigation,
      validarHorario,
    };
  },
});
</script>


<style scoped>
/* --- Aparência geral --- */
.container {
  display: flex;
  flex-direction: column;
  gap: 40px;
  padding: 20px;
  background: #f7f7f7;
  font-family: "Segoe UI", sans-serif;
  color: #333;
}

.page {
  background: white;
  border-radius: 10px;
  box-shadow: 0 0 5px rgba(0, 0, 0, 0.1);
  padding: 30px;
}

.titulo {
  text-align: center;
  margin-bottom: 10px;
  font-size: 18px;
  color: #2e5939;
  text-transform: uppercase;
}

/* --- Ações --- */
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;
  margin-bottom: 15px;
}

.time-input {
  padding: 6px 8px;
  border: 1px solid #ccc;
  border-radius: 6px;
  width: 120px;
  font-size: 13px;
  text-align: center;
}

.action-button {
  background: #2e5939;
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 6px 12px;
  cursor: pointer;
  font-size: 13px;
  transition: 0.2s;
}

.action-button:hover {
  background: #3e7b52;
}

.clear-button {
  background: #c94444;
}

.clear-button:hover {
  background: #a83636;
}

/* --- Tabelas --- */
table {
  width: 95%;
  margin: 0 auto 30px;
  border-collapse: collapse;
  font-size: 13px;
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
}

th {
  background-color: #2e5939;
  color: #fff;
  padding: 14px;
  font-weight: 500;
  text-align: center;
}

td {
  border: 1px solid #ddd;
  padding: 4px;
  text-align: center;
}

tbody tr:nth-child(even) {
  background: #f3f6f3;
}

tbody tr:hover {
  background: #eaf4ea;
}

table input {
  width: 70%;
  border: none;
  border-bottom: 1px solid #ccc;
  background: transparent;
  text-align: center;
  outline: none;
  padding: 2px;
}

table input:focus {
  border-bottom: 1px solid #2e5939;
}

/* --- Observações --- */
.observacoes {
  margin-top: 10px;
}

.observacoes textarea {
  width: 97%;
  border: 1px solid #ccc;
  border-radius: 6px;
  resize: none;
  padding: 8px;
  font-size: 13px;
  background: #fafafa;
}

/* --- Assinaturas --- */
.assinaturas {
  display: flex;
  justify-content: space-around;
  gap: 20px;
  margin-top: 20px;
}

.assinaturas div {
  text-align: center;
  flex: 1;
}

.assinaturas input {
  width: 90%;
  border: 1px solid #ccc;
  border-radius: 6px;
  padding: 40px 0;
  background: #fafafa;
}

/* --- Cabeçalho da página 2 --- */
.page-header {
  text-align: center;
  margin-bottom: 20px;
}

.page-header h2 {
  font-size: 18px;
  color: #2e5939;
  text-transform: uppercase;
  margin-bottom: 8px;
}

/* --- Subtítulo --- */
.subtitulo {
  text-align: center;
  font-size: 14px;
  color: #2e5939;
  text-transform: uppercase;
  margin-top: 20px;
  margin-bottom: 15px;
  font-weight: 600;
}

/* Linha de referência */
.ref-section {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  font-weight: bold;
  margin-bottom: 15px;
}

.ref-section input {
  border: none;
  border-bottom: 1px solid #555;
  width: 120px;
  text-align: center;
  font-size: 13px;
  outline: none;
  padding: 3px;
}

/* Dados do servidor */
.dados-servidor {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 90%;
  margin: 0 auto;
  background: #f9f9f9;
  padding: 10px;
  border-radius: 6px;
  border: 1px solid #ddd;
}

.dados-servidor .linha {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
}

.dados-servidor label {
  font-weight: 600;
  font-size: 13px;
  color: #333;
}

.dados-servidor input {
  border: none;
  border-bottom: 1px solid #aaa;
  background: transparent;
  text-align: center;
  font-size: 13px;
  padding: 2px 4px;
  width: 140px;
  outline: none;
}

.dados-servidor input:focus {
  border-bottom: 1px solid #2e5939;
}

/* --- Remover ícone do input time --- */
input[type="time"]::-webkit-calendar-picker-indicator {
  display: none;
  -webkit-appearance: none;
}

input[type="time"] {
  appearance: textfield;
  -moz-appearance: textfield;
  -webkit-appearance: textfield;
}
</style>

