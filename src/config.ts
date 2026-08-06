export const CONFIG = {
  SHEET_ID: '1Wp67-OX6MZ0zDbDlDrDRGScbonkeGJY6AWZ913FXxDU',
  /* O nome da aba não diferencia maiúsculas/minúsculas na busca (o Google
     Sheets ignora isso). Lista o ano inteiro para que uma aba nova criada na
     planilha (ex: "Agosto") apareça no dashboard automaticamente, sem precisar
     alterar este arquivo — abas que ainda não existem são apenas ignoradas. */
  ABAS: [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
  ],
  /* Custo de referência de uma visita em campo, usado para calcular a economia
     gerada por atendimentos remotos. null = calcula automaticamente a média real
     das visitas em campo da própria planilha. */
  CUSTO_VISITA_CAMPO: null as number | null,
  /* Toda OS com Tipo de Atendimento = "Preventiva" vira setor próprio, saindo de
     "Atendimento em Campo". Tem prioridade sobre a coluna Setor, porque hoje as
     preventivas estão marcadas como Campo na planilha.
     Mude para false se quiser que a coluna Setor mande sozinha. */
  SEPARAR_PREVENTIVAS: true,
};
