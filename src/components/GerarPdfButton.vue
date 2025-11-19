<template>
    <button @click="gerarPdf" class="btn-pdf">Gerar PDF</button>
</template>

<script>
import logo from "@/assets/images/img.png";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

export default {
    name: "GerarPdfButton",
    props: {
        frequencia: { type: Array, required: true },
        diasUteis: { type: Array, default: () => [] },
        cabecalho: { type: Object, required: true },
        observacoes: { type: String, default: "" },
        assinaturas: { type: Object, default: () => ({ chefe: "", superior: "" }) },
        extratoData: {
            type: Array,
            default: () => Array.from({ length: 7 }, () => ["", "", "", "", "", "", ""]),
        },
        movimentoData: {
            type: Array,
            default: () =>
                Array.from({ length: 7 }, () => ["", "", "", "", "", "", "", "", ""]),
        },
    },
    methods: {
        gerarPdf() {
            
            const camposObrigatorios = ['matricula', 'referencia', 'nome', 'cargo', 'carga', 'funcao', 'ua', 'lotacao'];
            const camposVazios = camposObrigatorios.filter(campo => !this.cabecalho[campo] || this.cabecalho[campo].trim() === '');
            
            if (camposVazios.length > 0) {
                alert('Por favor, preencha todos os campos obrigatórios do cabeçalho antes de gerar o PDF.');
                return;
            }
            
            const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
            doc.setFont("helvetica", "normal");

            // ======================
            // PÁGINA 1: FOLHA DE FREQUÊNCIA
            // ======================

            doc.addImage(logo, "PNG", 165, 8, 30, 25);

            doc.setFontSize(11);
            doc.text("DEPARTAMENTO DE TRÂNSITO DO DF - DETRAN", 105, 15, { align: "center" });
            doc.text("FOLHA DE FREQUÊNCIA", 105, 22, { align: "center" });

            doc.setFontSize(9);
            doc.text(`MATRÍCULA: ${this.cabecalho.matricula || ""}`, 15, 30);
            doc.text(`REF.: ${this.cabecalho.referencia || ""}`, 100, 30);
            doc.text(`NOME: ${this.cabecalho.nome || ""}`, 15, 35);
            doc.text(`CARGO: ${this.cabecalho.cargo || ""}`, 100, 35);
            doc.text(`FUNÇÃO: ${this.cabecalho.funcao || ""}`, 15, 40);
            doc.text(`UA: ${this.cabecalho.ua || ""}`, 100, 40);
            doc.text(`LOTAÇÃO: ${this.cabecalho.lotacao || ""}`, 15, 45);
            doc.text(`CARGA HORÁRIA MENSAL: ${this.cabecalho.carga || ""}`, 100, 45);
            

            // Tabela de Frequência

            const refParts = this.cabecalho.referencia.split("/");
            const mes = parseInt(refParts[0]);
            const ano = parseInt(refParts[1]);
            const diasNoMes = new Date(ano, mes, 0).getDate();


            const dadosPorDia = {};
            this.diasUteis.forEach((dia, index) => {
                dadosPorDia[dia] = this.frequencia[index];
            });

            
            const tabelaFrequencia = [];
            for (let dia = 1; dia <= diasNoMes; dia++) {
                const data = new Date(ano, mes - 1, dia);
                const diaSemana = data.getDay();
                const isFimDeSemana = diaSemana === 0 || diaSemana === 6;

                const dados = dadosPorDia[dia] || {
                    assinatura: "",
                    entrada1: "",
                    saida1: "",
                    entrada2: "",
                    saida2: "",
                    codigo: ""
                };

                tabelaFrequencia.push({
                    dia: dia.toString().padStart(2, "0"),
                    assinatura: dados.assinatura || "",
                    entrada1: dados.entrada1 || "",
                    assinatura2: dados.assinatura || "",
                    saida1: dados.saida1 || "",
                    assinatura3: dados.assinatura || "",
                    entrada2: dados.entrada2 || "",
                    assinatura4: dados.assinatura || "",
                    saida2: dados.saida2 || "",
                    codigo: dados.codigo || "",
                    isFimDeSemana: isFimDeSemana
                });
            }

            autoTable(doc, {
                startY: 60,
                head: [
                    [
                        "DIA",
                        "ASS.",
                        "ENTRADA 1",
                        "ASS.",
                        "SAÍDA 1",
                        "ASS.",
                        "ENTRADA 2",
                        "ASS.",
                        "SAÍDA 2",
                        "CÓDIGO",
                    ],
                ],
                body: tabelaFrequencia.map(row => [
                    row.dia,
                    row.assinatura,
                    row.entrada1,
                    row.assinatura2,
                    row.saida1,
                    row.assinatura3,
                    row.entrada2,
                    row.assinatura4,
                    row.saida2,
                    row.codigo
                ]),
                styles: { halign: "center", fontSize: 7.8, cellPadding: 1.3, lineWidth: 0.1 },
                headStyles: { fillColor: [240, 240, 240], textColor: 0 },
                didParseCell: function (data) {
                    
                    if (data.section === 'body' && tabelaFrequencia[data.row.index].isFimDeSemana) {
                        data.cell.styles.fillColor = [169, 169, 169]; 
                    }
                },
                columnStyles: {
                    0: { cellWidth: 7 },
                    1: { cellWidth: 23 },
                    2: { cellWidth: 16 },
                    3: { cellWidth: 23 },
                    4: { cellWidth: 16 },
                    5: { cellWidth: 23 },
                    6: { cellWidth: 16 },
                    7: { cellWidth: 23 },
                    8: { cellWidth: 16 },
                    9: { cellWidth: 16 },
                },
                tableWidth: "wrap",
                halign: "center",
            });

            let finalY = doc.lastAutoTable.finalY + 8;
            doc.setFontSize(9);
            
            
            doc.text("OBSERVAÇÕES:", 14, finalY);
            doc.rect(14, finalY + 2, 82, 18);
            const textoObs = this.observacoes || "";
            const linhasObs = doc.splitTextToSize(textoObs, 78);
            doc.text(linhasObs, 16, finalY + 7);

            doc.text("ASSINATURA DO SERVIDOR:", 100, finalY);
            doc.rect(100, finalY + 2, 96, 18);
            doc.line(110, finalY + 17, 186, finalY + 17);

            finalY += 26;
            doc.setFontSize(8);
            doc.text("ESTE DOCUMENTO NÃO PODERÁ CONTER RASURAS", 70, finalY + 6);
            doc.text(
                "Núcleo de Análise e Desenvolvimento de Sistema - GERSAG/DIRTEC - DETRAN/DF",
                52,
                finalY + 10
            );

            // ======================
            // PÁGINA 2: EXTRATO DA FREQUÊNCIA
            // ======================
            doc.addPage();

            
            doc.addImage(logo, "PNG", 165, 8, 30, 25);

            doc.setFont("helvetica", "normal");
            doc.setFontSize(11);
            doc.text("DEPARTAMENTO DE TRÂNSITO DO DF - DETRAN", 105, 15, { align: "center" });

            doc.setFontSize(9);
            doc.text(`MATRÍCULA: ${this.cabecalho.matricula || ""}`, 14, 25);
            doc.text(`UA: ${this.cabecalho.ua || ""}`, 80, 25);
            doc.text(`TP/UA: ${this.cabecalho.tpUa || ""}`, 140, 25);

            doc.text(`LOTAÇÃO: ${this.cabecalho.lotacao || ""}`, 14, 31);
            doc.text(`EXTRATO DA FREQUÊNCIA, REF.: ${this.cabecalho.referencia || ""}`, 14, 37);

            // Tabela Extrato da Frequência
            const extratoVazio =
                this.extratoData || Array.from({ length: 7 }, () => ["", "", "", "", "", "", ""]);
            autoTable(doc, {
                startY: 42,
                head: [["CÓD", "DESCRIÇÃO", "UA", "LOTAÇÃO", "PRAZO", "FREQ.", "SALDO ANUAL"]],
                body: extratoVazio,
                styles: { halign: "center", fontSize: 7, cellPadding: 1, lineWidth: 0.1 },
                headStyles: { fillColor: [240, 240, 240], textColor: 0 },
                margin: { left: 14, right: 14 },
            });

            let y2 = doc.lastAutoTable.finalY + 10;
            doc.setFontSize(9);
            doc.text("MOVIMENTO MENSAL DA FREQUÊNCIA", 14, y2);

            const movCols = ["OPR", "CÓD. OCOR.", "UA", "LOTAÇÃO", "TP", "PRAZO", "FREQ.", "DIA INI.", "DIA FIM"];
            const movTable =
                this.movimentoData || Array.from({ length: 7 }, () => Array(movCols.length).fill(""));
            autoTable(doc, {
                startY: y2 + 3,
                head: [movCols],
                body: movTable,
                styles: { halign: "center", fontSize: 6.8, cellPadding: 1, lineWidth: 0.1 },
                headStyles: { fillColor: [240, 240, 240], textColor: 0 },
                margin: { left: 14, right: 14 },
                pageBreak: "avoid",
            });

            // Assinaturas
            y2 = doc.lastAutoTable.finalY + 15;
            doc.setFontSize(8);
            doc.text("ASSINATURA E CARIMBO DO CHEFE IMEDIATO", 25, y2);
            doc.text("ASSINATURA E CARIMBO DO SUPERIOR HIERÁRQUICO", 115, y2);

            if (this.assinaturas.chefe) doc.text(this.assinaturas.chefe, 50, y2 + 18);
            if (this.assinaturas.superior) doc.text(this.assinaturas.superior, 140, y2 + 18);
            doc.line(14, y2 + 20, 95, y2 + 20);
            doc.line(110, y2 + 20, 196, y2 + 20);

            
            y2 += 32;
            doc.setFontSize(8);
            doc.text("CÓDIGOS E DESCRIÇÕES:", 14, y2);
            
            const codigos = [
                ["18053 - HORAS ADICIONAIS"],
                ["18077 - ADICIONAL NOTURNO"],
                ["40010 - FALTA"],
                ["40034 - FALTA PARALISAÇÃO"],
            ];
            
            autoTable(doc, {
                startY: y2 + 2,
                body: codigos,
                styles: { halign: "left", fontSize: 6.5, cellPadding: 0.6 },
                columnStyles: { 0: { cellWidth: 60 } },
                margin: { left: 14 },
                theme: "plain",
            });

        
            const ocorrY = y2;
            doc.text("OCORRÊNCIAS:", 78, ocorrY);
            
            const ocorrencias = [
                ["1.0 FÉRIAS", "2.7 LIC. MÉDICA"],
                ["2.1 LIC. PRÊMIO", "2.8 LIC. DOENÇA PESSOA FAMÍLIA"],
                ["2.2 LIC. ADOTANTE", "2.9 LIC. DOAÇÃO DE SANGUE"],
                ["2.3 LIC. GESTANTE", "2.10 LIC. AFASTAMENTO CÔNJUGE"],
                ["2.4 LIC. PATERNIDADE", "2.11 LIC. ATIVIDADE POLÍTICA"],
                ["2.5 LIC. GALA", "2.12 LIC. MANDATO CLASSISTA"],
                ["2.6 LIC. NOJO", "2.13 LIC. SEM VENCIMENTO"],
                ["2.14 ABONO LEI 1303/97", "5.0 ESTUDO / CURSO"],
                ["3.0 SERVIÇO OBRIGATÓRIO", "6.0 FALTA INJUSTIFICADA"],
                ["4.0 VIAGEM A SERVIÇO", "7.0 SUSPENSÃO"],
                ["", "8.0 PRISÃO ADMINISTRATIVA"],
                ["", "9.0 OUTROS AFASTAMENTOS"],
            ];
            
            autoTable(doc, {
                startY: y2 + 2,
                body: ocorrencias,
                styles: { halign: "left", fontSize: 6.5, cellPadding: 0.6 },
                columnStyles: { 
                    0: { cellWidth: 60 },
                    1: { cellWidth: 60 }
                },
                margin: { left: 78 },
                theme: "plain",
                pageBreak: "avoid",
            });

            // Rodapé
            y2 = doc.lastAutoTable.finalY + 50;
            if (y2 > 270) y2 = 270;
            doc.setFontSize(7.5);
            doc.text("ESTE DOCUMENTO NÃO PODERÁ CONTER RASURAS", 70, y2);
            doc.text(
                "Núcleo de Análise e Desenvolvimento de Sistema - GERSAG/DIRTEC - DETRAN/DF",
                52,
                y2 + 4
            );

            // Salva PDF
            doc.save("folha_frequencia_detran.pdf");
        },
    },
};
</script>

<style scoped>
.btn-pdf {
    display: block;
    margin: 20px auto;
    background-color: #111;
    color: white;
    border: none;
    padding: 10px 20px;
    border-radius: 6px;
    cursor: pointer;
    font-weight: bold;
    transition: background 0.2s ease;
}

.btn-pdf:hover {
    background-color: #000;
}
</style>
