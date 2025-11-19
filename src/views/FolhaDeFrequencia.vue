<template>
    <div class="folha-frequencia">
        <h2>FOLHA DE FREQUÊNCIA</h2>

        <CabecalhoForm :cabecalho="cabecalho" @update:diasUteis="atualizarDiasUteis" />
        <TabelaFrequencia :frequencia="frequencia" :diasUteis="diasUteis" v-model:observacoes="observacoes"
            v-model:assinaturas="assinaturas" ref="tabelaFrequenciaRef" />
        <GerarPdfButton :frequencia="frequencia" :diasUteis="diasUteis" :cabecalho="cabecalho" :observacoes="observacoes"
            :assinaturas="assinaturas" :extratoData="extratoData" :movimentoData="movimentoData" />

    </div>
</template>

<script>
import CabecalhoForm from "../components/CabecalhoForm.vue";
import GerarPdfButton from "../components/GerarPdfButton.vue";
import TabelaFrequencia from "../components/TabelaFrequencia.vue";

export default {
    name: "FolhaDeFrequencia",
    components: { CabecalhoForm, TabelaFrequencia, GerarPdfButton },
    data() {
        return {
            cabecalho: {
                matricula: "",
                referencia: "",
                nome: "",
                carga : "",
                cargo: "",
                funcao: "",
                ua: "",
                lotacao: "",
            },
            frequencia: Array.from({ length: 1 }, () => ({
                entrada1: "",
                saida1: "",
                entrada2: "",
                saida2: "",
                codigo: "",
                assinatura: "",
            })),
            observacoes: "",
            assinaturas: {
                chefe: "",
                superior: "",
            },
            extratoData: Array.from({ length: 7 }, () => ["", "", "", "", "", "", ""]),
            movimentoData: Array.from({ length: 7 }, () => ["", "", "", "", "", "", "", "", ""]),
            diasUteis: [],
        };
    },
    methods: {
        syncTabelaData() {
            const tabela = this.$refs.tabelaFrequenciaRef;
            if (tabela) {
                this.extratoData = tabela.extratoData || this.extratoData;
                this.movimentoData = tabela.movimentoData || this.movimentoData;
            }
        },
        getDiasDoMes(referencia) {
            
            if (!referencia || !referencia.includes("/")) return 31;
            
            const partes = referencia.split("/");
            const mes = parseInt(partes[0], 10);
            const ano = parseInt(partes[1], 10);
            
            if (isNaN(mes) || isNaN(ano) || mes < 1 || mes > 12) return 31;
            
            return new Date(ano, mes, 0).getDate();
        },
        atualizarFrequencia() {
            const dias = this.getDiasDoMes(this.cabecalho.referencia);
            const frequenciaAtual = this.frequencia.length;
            
            console.log(`Referência: ${this.cabecalho.referencia}, Dias calculados: ${dias}, Dias atuais: ${frequenciaAtual}`);
            
            if (dias !== frequenciaAtual) {
                if (dias > frequenciaAtual) {
                    for (let i = frequenciaAtual; i < dias; i++) {
                        this.frequencia.push({
                            entrada1: "",
                            saida1: "",
                            entrada2: "",
                            saida2: "",
                            codigo: "",
                            assinatura: "",
                        });
                    }
                } else {
                    this.frequencia.splice(dias);
                }
                console.log(`Frequência atualizada para ${this.frequencia.length} dias`);
            }
        },
        atualizarDiasUteis(dias) {
            console.log(`Dias úteis recebidos (total: ${dias.length}):`, dias);
            this.diasUteis = dias;
            
            const diasNecessarios = dias.length;
            const frequenciaAtual = this.frequencia.length;
            
            if (diasNecessarios !== frequenciaAtual) {
                if (diasNecessarios > frequenciaAtual) {
                    for (let i = frequenciaAtual; i < diasNecessarios; i++) {
                        this.frequencia.push({
                            entrada1: "",
                            saida1: "",
                            entrada2: "",
                            saida2: "",
                            codigo: "",
                            assinatura: "",
                        });
                    }
                } else {
                    this.frequencia.splice(diasNecessarios);
                }
                console.log(`Frequência atualizada para ${this.frequencia.length} linhas (apenas dias úteis)`);
            }
        }
    },
    mounted() {
        this.syncTabelaData();
    },
    updated() {
        this.syncTabelaData();
    }
};
</script>

<style scoped>
.folha-frequencia {
    font-family: Arial, sans-serif;
    padding: 20px;
    max-width: 1000px;
    margin: 0 auto;
    min-height: 100vh;
    overflow-y: auto;
}

h1,
h2 {
    text-align: center;
    margin: 0;
    padding: 8px 0;
}

table {
    width: 100%;
    border-collapse: collapse;
}

body,
html {
    height: 100%;
    margin: 0;
    padding: 0;
    overflow-y: auto;
}
</style>