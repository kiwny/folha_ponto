<template>
    <div class="cabecalho">
        <div v-for="(valor, campo) in cabecalho" :key="campo" class="campo-cabecalho">
            <label :for="campo">{{ labels[campo] }}:</label>
            <input v-if="campo === 'referencia'" :id="campo" type="month" :value="mesAnoParaInput(cabecalho[campo])"
                @input="atualizarReferencia($event)" :placeholder="placeholders[campo] || labels[campo]" required @keydown="handleKeyNavigation" />
            <input v-else-if="campo === 'nome' || campo === 'cargo' || campo === 'funcao'" :id="campo" type="text" v-model="cabecalho[campo]" :placeholder="placeholders[campo] || labels[campo]" required @keydown="handleKeyNavigation" @input="validarApenasLetras($event, campo)" />
            <input v-else :id="campo" type="text" v-model="cabecalho[campo]" :placeholder="placeholders[campo] || labels[campo]" required @keydown="handleKeyNavigation" />
        </div>
    </div>
</template>

<script>
export default {
    name: "CabecalhoForm",
    props: {
        cabecalho: { type: Object, required: true },
    },
    emits: ["update:diasUteis"],
    data() {
        return {
            labels: {
                matricula: "Matrícula",
                referencia: "Referência",
                nome: "Nome",
                cargo: "Cargo",
                carga: "Carga Horária",
                funcao: "Função",
                ua: "TP-UA",
                lotacao: "Lotação",
            },
            placeholders: {
                matricula: "Ex: 00000000",
                referencia: "",
                nome: "",
                cargo: "ASSESSOR",
                carga: "040h",
                funcao: "ASSESSOR TECNICO DIRTEC",
                ua: "001-DETRAN / PRINCIPAL",
                lotacao: "000000000000- DIRTEC -DETRAN/DF",
            },
        };
    },
    methods: {
        mesAnoParaInput(referencia) {
            if (!referencia || !referencia.includes("/")) return "";
            const [mes, ano] = referencia.split("/");
            return `${ano}-${mes}`;
        },
        validarApenasLetras(event, campo) {
            const valor = event.target.value;
            const valorFiltrado = valor.replace(/[^a-zA-ZÀ-ÿ\s]/g, '');
            this.cabecalho[campo] = valorFiltrado;
        },
        atualizarReferencia(event) {
            const valorInput = event.target.value;
            if (!valorInput) return;
            const [ano, mes] = valorInput.split("-");
            const referenciaFormatada = `${mes}/${ano}`;

            this.cabecalho.referencia = referenciaFormatada;

            const resultado = this.calcularDiasUteis(parseInt(ano), parseInt(mes));
            this.$emit("update:diasUteis", resultado.dias);
        },
        calcularDiasUteis(ano, mes) {
            const diasNoMes = new Date(ano, mes, 0).getDate();
            const diasUteis = [];

            console.log(`Calculando dias úteis para ${mes}/${ano}`);

            for (let dia = 1; dia <= diasNoMes; dia++) {
                const data = new Date(ano, mes - 1, dia);
                const diaSemana = data.getDay();

                if (diaSemana >= 1 && diaSemana <= 5) {
                    diasUteis.push(dia);
                }
            }

            console.log(`Total de dias úteis: ${diasUteis.length} de ${diasNoMes} dias no mês`);
            console.log(`Dias úteis: ${diasUteis.join(', ')}`);

            return {
                total: diasUteis.length,
                dias: diasUteis
            };
        },
        handleKeyNavigation(event) {
            const target = event.target;
            const currentDiv = target.closest('.campo-cabecalho');
            
            if (!currentDiv) return;

            let nextInput = null;

            switch (event.key) {
                case 'ArrowRight':
                case 'ArrowDown':
                    let nextDiv = currentDiv.nextElementSibling;
                    while (nextDiv) {
                        const input = nextDiv.querySelector('input');
                        if (input) {
                            nextInput = input;
                            break;
                        }
                        nextDiv = nextDiv.nextElementSibling;
                    }
                    break;
                case 'ArrowLeft':
                case 'ArrowUp':
                    let prevDiv = currentDiv.previousElementSibling;
                    while (prevDiv) {
                        const input = prevDiv.querySelector('input');
                        if (input) {
                            nextInput = input;
                            break;
                        }
                        prevDiv = prevDiv.previousElementSibling;
                    }
                    break;
                case 'Enter':
                    let nextDivEnter = currentDiv.nextElementSibling;
                    while (nextDivEnter) {
                        const input = nextDivEnter.querySelector('input');
                        if (input) {
                            nextInput = input;
                            break;
                        }
                        nextDivEnter = nextDivEnter.nextElementSibling;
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
    }
};
</script>

<style scoped>
/* --- Layout geral --- */
.cabecalho {
    margin: 25px 0;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 14px 18px;
    background: #f9faf9;
    border: 1px solid #e0e0e0;
    border-radius: 10px;
    padding: 20px;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
}

/* --- Cada campo individual --- */
.campo-cabecalho {
    display: grid;
    flex-direction: column;
    gap: 6px;
}

/* --- Rótulos --- */
.cabecalho label {
    font-weight: 600;
    font-size: 13px;
    color: #2e5939;
    margin-bottom: 4px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

/* --- Inputs --- */
.cabecalho input {
    width: 80%;
    padding: 8px 10px;
    border: 1px solid #ccc;
    border-radius: 6px;
    font-size: 13px;
    transition: 0.2s ease;
    background: #fff;
}

/* --- Foco e interação --- */
.cabecalho input:focus {
    border-color: #2e5939;
    box-shadow: 0 0 4px rgba(46, 89, 57, 0.2);
    outline: none;
}

/* --- Efeito ao passar o mouse --- */
.cabecalho input:hover {
    border-color: #3e7b52;
}

/* --- Aparência responsiva --- */
@media (max-width: 600px) {
    .cabecalho {
        grid-template-columns: 1fr;
    }
}
</style>
