
export interface CabecalhoData {
    matricula: string;
    referencia: string;
    nome: string;
    carga: string;
    cargo: string;
    funcao: string;
    ua: string;
    lotacao: string;
}

export interface FrequenciaItem {
    entrada1: string;
    saida1: string;
    entrada2: string;
    saida2: string;
    codigo: string;
    assinatura: string;
}

export interface AssinaturasData {
    chefe: string;
    superior: string;
}

export interface DiasUteisInfo {
    total: number;
    dias: number[];
}

// Tipos para tabelas auxiliares
export type ExtratoRow = [string, string, string, string, string, string, string];
export type MovimentoRow = [string, string, string, string, string, string, string, string, string];

export interface ExtratoData {
    referencia: string;
}
