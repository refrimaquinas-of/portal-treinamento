'use strict';
(function(root){const data=[
  {
    "id": "financeiro-solicitacao-de-cadastro",
    "target": "financeiro",
    "name": "Solicitação de cadastro",
    "group": "Solicitações",
    "fields": [
      {
        "key": "loja",
        "label": "Loja solicitante",
        "type": "select",
        "options": [
          "Matriz Araguaína",
          "Marabá",
          "Parauapebas",
          "Canaã dos Carajás",
          "Imperatriz"
        ],
        "required": true
      },
      {
        "key": "documento",
        "label": "CNPJ ou CPF",
        "type": "text",
        "required": true
      },
      {
        "key": "responsavel",
        "label": "Nome do responsável",
        "type": "text",
        "required": true
      },
      {
        "key": "telefone",
        "label": "Telefone",
        "type": "text",
        "required": true
      },
      {
        "key": "rca",
        "label": "RCA",
        "type": "text",
        "required": true
      }
    ],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": false,
    "help": "Informe o cliente e anexe as consultas da Receita Federal e do Sintegra ou Portal da Nota. O Financeiro responde no mesmo pedido.",
    "attachments": [
      {
        "key": "receita",
        "label": "Consulta Receita Federal (CNPJ/CPF)",
        "group": "Consultas",
        "sensitive": false,
        "required": true
      },
      {
        "key": "sintegra",
        "label": "Consulta Sintegra ou Portal da Nota",
        "group": "Consultas",
        "sensitive": false,
        "required": true
      }
    ],
    "finance": true
  },
  {
    "id": "fin-boleto-liberacao",
    "target": "financeiro",
    "name": "Liberação no boleto",
    "group": "Pagamento",
    "fields": [
      {
        "key": "loja",
        "label": "Loja solicitante",
        "type": "select",
        "options": [
          "Matriz Araguaína",
          "Marabá",
          "Parauapebas",
          "Canaã dos Carajás",
          "Imperatriz"
        ],
        "required": true
      },
      {
        "key": "pedido",
        "label": "Nº do pedido / orçamento",
        "type": "text",
        "required": true
      },
      {
        "key": "cliente",
        "label": "Código do cliente",
        "type": "text",
        "required": true
      },
      {
        "key": "valor",
        "label": "Valor",
        "type": "money",
        "required": true
      },
      {
        "key": "condicao",
        "label": "Condição do boleto",
        "type": "text",
        "required": true
      },
      {
        "key": "rca",
        "label": "RCA",
        "type": "text",
        "required": true
      }
    ],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": false,
    "help": "Anexe as duas consultas e a autorização do cliente. Aguarde a liberação do Financeiro antes de prosseguir.",
    "attachments": [
      {
        "key": "receita",
        "label": "Consulta Receita Federal (CNPJ/CPF)",
        "group": "Consultas",
        "sensitive": false,
        "required": true
      },
      {
        "key": "sintegra",
        "label": "Consulta Sintegra ou Portal da Nota",
        "group": "Consultas",
        "sensitive": false,
        "required": true
      },
      {
        "key": "autorizacao",
        "label": "Print ou áudio da autorização do cliente",
        "group": "Comprovantes",
        "sensitive": false,
        "required": true
      }
    ],
    "finance": true
  },
  {
    "id": "financeiro-confirmacao-de-deposito",
    "target": "financeiro",
    "name": "Confirmação de depósito / PIX",
    "group": "Solicitações",
    "fields": [
      {
        "key": "forma",
        "label": "Forma",
        "type": "select",
        "options": [
          "PIX",
          "Depósito"
        ],
        "required": true
      },
      {
        "key": "valor",
        "label": "Valor",
        "type": "money",
        "required": true
      },
      {
        "key": "loja",
        "label": "Loja solicitante",
        "type": "select",
        "options": [
          "Matriz Araguaína",
          "Marabá",
          "Parauapebas",
          "Canaã dos Carajás",
          "Imperatriz"
        ],
        "required": true
      },
      {
        "key": "data",
        "label": "Data do depósito",
        "type": "date",
        "required": true
      },
      {
        "key": "banco",
        "label": "Banco",
        "type": "text",
        "required": false
      }
    ],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": false,
    "help": "Informe valor, data e loja. O Financeiro responde se localizou o depósito ou PIX.",
    "attachments": [
      {
        "key": "comprovante",
        "label": "Comprovante do depósito",
        "group": "Comprovantes",
        "when": null,
        "sensitive": false,
        "required": false
      }
    ],
    "finance": true
  },
  {
    "id": "financeiro-vinculacao-de-deposito",
    "target": "financeiro",
    "name": "Vinculação de depósito",
    "group": "Solicitações",
    "fields": [
      {
        "key": "loja",
        "label": "Loja solicitante",
        "type": "select",
        "options": [
          "Matriz Araguaína",
          "Marabá",
          "Parauapebas",
          "Canaã dos Carajás",
          "Imperatriz"
        ],
        "required": true
      },
      {
        "key": "cliente",
        "label": "Código do cliente",
        "type": "text",
        "required": true
      },
      {
        "key": "pedido",
        "label": "Nº do pedido / orçamento",
        "type": "text",
        "required": true
      },
      {
        "key": "valor",
        "label": "Valor",
        "type": "money",
        "required": true
      },
      {
        "key": "rca",
        "label": "RCA",
        "type": "text",
        "required": true
      },
      {
        "key": "deposito",
        "label": "Depósito: data, banco, valor e loja",
        "type": "text",
        "required": true
      }
    ],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": false,
    "help": "Selecione uma confirmação de depósito existente ou descreva o depósito. Anexe as duas consultas para pedir vinculação e liberação.",
    "attachments": [
      {
        "key": "receita",
        "label": "Consulta Receita Federal (CNPJ/CPF)",
        "group": "Consultas",
        "sensitive": false,
        "required": true
      },
      {
        "key": "sintegra",
        "label": "Consulta Sintegra ou Portal da Nota",
        "group": "Consultas",
        "sensitive": false,
        "required": true
      }
    ],
    "finance": true
  },
  {
    "id": "financeiro-boleto-atualizado",
    "target": "financeiro",
    "name": "2ª via ou boleto atualizado",
    "group": "Solicitações",
    "fields": [
      {
        "key": "cliente",
        "label": "Código do cliente",
        "type": "text",
        "required": true
      },
      {
        "key": "necessidade",
        "label": "O que precisa",
        "type": "select",
        "options": [
          "Todos os boletos de uma NF-e",
          "Boletos em aberto do cliente",
          "Boleto atualizado (vencido)",
          "2ª via de um boleto"
        ],
        "required": true
      },
      {
        "key": "nfe",
        "label": "Nº da NF-e",
        "type": "text",
        "options": null,
        "when": {
          "necessidade": "Todos os boletos de uma NF-e"
        },
        "required": true
      }
    ],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": false,
    "help": "Selecione os boletos necessários. Para todos os boletos de uma NF-e, informe seu número. O Financeiro devolve os arquivos aqui.",
    "attachments": [
      {
        "key": "nfe_pdf",
        "label": "PDF da NF-e",
        "group": "Documentos do cliente",
        "when": null,
        "sensitive": false,
        "required": false
      }
    ],
    "finance": true
  },
  {
    "id": "financeiro-geracao-de-link-de-pagamento-por-cartao",
    "target": "financeiro",
    "name": "Geração de link de pagamento por cartão",
    "group": "Solicitações",
    "fields": [
      {
        "key": "cliente",
        "label": "Código do cliente",
        "type": "text",
        "required": true
      },
      {
        "key": "pedido",
        "label": "Nº do pedido / orçamento",
        "type": "text",
        "required": true
      },
      {
        "key": "valor",
        "label": "Valor",
        "type": "money",
        "required": true
      },
      {
        "key": "parcelas",
        "label": "Parcelas",
        "type": "select",
        "options": [
          "1",
          "2",
          "3",
          "4",
          "5",
          "6",
          "7",
          "8",
          "9",
          "10",
          "11",
          "12"
        ],
        "required": true
      },
      {
        "key": "loja",
        "label": "Loja solicitante",
        "type": "select",
        "options": [
          "Matriz Araguaína",
          "Marabá",
          "Parauapebas",
          "Canaã dos Carajás",
          "Imperatriz"
        ],
        "required": true
      },
      {
        "key": "rca",
        "label": "RCA",
        "type": "text",
        "required": true
      },
      {
        "key": "primeira",
        "label": "Primeira compra do cliente?",
        "type": "select",
        "options": [
          "Não",
          "Sim"
        ],
        "required": true
      },
      {
        "key": "terceiro",
        "label": "Cartão de terceiro?",
        "type": "select",
        "options": [
          "Não",
          "Sim"
        ],
        "required": true
      }
    ],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": false,
    "help": "Após receber o link, envie-o ao cliente e anexe o comprovante de pagamento. Após a confirmação, use Pedir liberação no boleto.",
    "attachments": [
      {
        "key": "receita",
        "label": "Consulta Receita Federal (CNPJ/CPF)",
        "group": "Consultas",
        "sensitive": false,
        "required": true
      },
      {
        "key": "sintegra",
        "label": "Consulta Sintegra ou Portal da Nota",
        "group": "Consultas",
        "sensitive": false,
        "required": true
      },
      {
        "key": "cnh",
        "label": "CNH",
        "group": "Documentos do cliente",
        "when": {
          "primeira": "Sim"
        },
        "sensitive": true,
        "required": true
      },
      {
        "key": "cartao",
        "label": "Cartão frente e verso — sem código de segurança",
        "group": "Documentos do cliente",
        "when": {
          "primeira": "Sim"
        },
        "sensitive": true,
        "required": true
      },
      {
        "key": "contrato",
        "label": "Contrato social",
        "group": "Documentos do cliente",
        "when": {
          "primeira": "Sim"
        },
        "sensitive": true,
        "required": true
      },
      {
        "key": "termo1",
        "label": "Termo 1: autorização do titular",
        "group": "Documentos do cliente",
        "when": {
          "terceiro": "Sim"
        },
        "sensitive": true,
        "required": true
      },
      {
        "key": "termo2",
        "label": "Termo 2 assinado (nome a confirmar)",
        "group": "Documentos do cliente",
        "when": {
          "terceiro": "Sim"
        },
        "sensitive": true,
        "required": true
      }
    ],
    "finance": true
  },
  {
    "id": "financeiro-comprovante-de-pagamento-por-link",
    "target": "financeiro",
    "name": "Comprovante de pagamento por link",
    "group": "Solicitações",
    "fields": [],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": false,
    "help": "Abra o pedido original do link de cartão e envie o comprovante nele. Não é necessário criar outro pedido.",
    "attachments": [],
    "finance": true
  },
  {
    "id": "financeiro-cancelamento-de-pedido",
    "target": "financeiro",
    "name": "Cancelamento de pedido ou NF",
    "group": "Solicitações",
    "fields": [
      {
        "key": "cancelar",
        "label": "O que cancelar",
        "type": "select",
        "options": [
          "Pedido",
          "NF"
        ],
        "required": true
      },
      {
        "key": "separado",
        "label": "Situação do pedido",
        "type": "select",
        "options": [
          "Separado",
          "Não separado"
        ],
        "required": true
      },
      {
        "key": "pedido",
        "label": "Nº do pedido / orçamento",
        "type": "text",
        "required": true
      },
      {
        "key": "valor",
        "label": "Valor",
        "type": "money",
        "required": true
      },
      {
        "key": "cliente",
        "label": "Código do cliente",
        "type": "text",
        "required": true
      },
      {
        "key": "solicitante",
        "label": "Solicitante",
        "type": "text",
        "required": true
      },
      {
        "key": "motivo",
        "label": "Motivo",
        "type": "select",
        "options": [
          "Produtos com falta no estoque",
          "Produto com preço divergente",
          "Cliente não efetuou o pagamento",
          "Cliente não veio fazer a retirada do produto (3 dias úteis)",
          "Arrependimento do cliente ou descumprimento de contrato",
          "Outro"
        ],
        "required": true
      },
      {
        "key": "refeito",
        "label": "Pedido refeito nº",
        "type": "text",
        "required": false
      },
      {
        "key": "observacoes",
        "label": "Observações complementares",
        "type": "textarea",
        "required": false
      }
    ],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": false,
    "help": "As áreas dão ciência em sequência: Gerente de Vendas, Pós-Vendas, Gerente de Estoque, Estoquista e Financeiro.",
    "attachments": [
      {
        "key": "pedido_copia",
        "label": "Cópia do pedido",
        "group": "Documentos do cliente",
        "when": {
          "cancelar": "Pedido"
        },
        "sensitive": false,
        "required": true
      },
      {
        "key": "nf_copia",
        "label": "Cópia da NF",
        "group": "Documentos do cliente",
        "when": {
          "cancelar": "NF"
        },
        "sensitive": false,
        "required": true
      },
      {
        "key": "papel",
        "label": "Termo em papel assinado (transição)",
        "group": "Documentos do cliente",
        "when": null,
        "sensitive": false,
        "required": false
      }
    ],
    "finance": true
  },
  {
    "id": "financeiro-atualizacao-de-cadastro-ou-tabela",
    "target": "financeiro",
    "name": "Atualização de cadastro ou tabela",
    "group": "Solicitações",
    "fields": [],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": true,
    "help": "Campos obrigatórios aguardam o passo 1 do procedimento original. Descreva a solicitação nas observações."
  },
  {
    "id": "financeiro-valor-para-pagamento-de-premiacao",
    "target": "financeiro",
    "name": "Valor para pagamento de premiação",
    "group": "Solicitações",
    "fields": [
      {
        "key": "periodo",
        "label": "Descrição / período",
        "type": "textarea",
        "required": true
      },
      {
        "key": "valor",
        "label": "Valor",
        "type": "money",
        "required": true
      }
    ],
    "steps": [],
    "confidential": true,
    "sla": null,
    "pending": false,
    "help": "Pedido reservado: Cora autoriza, Quitéria do Financeiro registra a entrega do valor e o solicitante confirma o recebimento.",
    "attachments": [
      {
        "key": "valores",
        "label": "Arquivo com os valores",
        "group": "Documentos do cliente",
        "when": null,
        "sensitive": true,
        "required": true
      }
    ],
    "finance": true
  },
  {
    "id": "financeiro-aplicacao-de-desconto",
    "target": "financeiro",
    "name": "Aplicação de desconto",
    "group": "Solicitações",
    "fields": [],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": true,
    "help": "Em definição com a diretoria. Nenhuma regra de desconto está autorizada neste formulário.",
    "attachments": [],
    "finance": true
  },
  {
    "id": "rh-folha-de-ponto",
    "target": "rh",
    "name": "Folha de ponto",
    "group": "Solicitações",
    "fields": [],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": true,
    "help": "Campos obrigatórios aguardam o passo 1 do procedimento original. Descreva a solicitação nas observações."
  },
  {
    "id": "rh-uniformes-e-crachas",
    "target": "rh",
    "name": "Uniformes e crachás",
    "group": "Solicitações",
    "fields": [],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": true,
    "help": "Campos obrigatórios aguardam o passo 1 do procedimento original. Descreva a solicitação nas observações."
  },
  {
    "id": "rh-holerites",
    "target": "rh",
    "name": "Holerites",
    "group": "Solicitações",
    "fields": [],
    "steps": [],
    "confidential": true,
    "sla": null,
    "pending": true,
    "help": "Campos obrigatórios aguardam o passo 1 do procedimento original. Descreva a solicitação nas observações."
  },
  {
    "id": "rh-folgas",
    "target": "rh",
    "name": "Folgas",
    "group": "Solicitações",
    "fields": [],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": true,
    "help": "Campos obrigatórios aguardam o passo 1 do procedimento original. Descreva a solicitação nas observações."
  },
  {
    "id": "estoque-confirmacao-do-peso-do-cobre",
    "target": "estoque",
    "name": "Confirmação do peso do cobre",
    "group": "Solicitações",
    "fields": [],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": true,
    "help": "Campos obrigatórios aguardam o passo 1 do procedimento original. Descreva a solicitação nas observações."
  },
  {
    "id": "estoque-confirmacao-da-quantidade-de-cabo",
    "target": "estoque",
    "name": "Confirmação da quantidade de cabo",
    "group": "Solicitações",
    "fields": [],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": true,
    "help": "Campos obrigatórios aguardam o passo 1 do procedimento original. Descreva a solicitação nas observações."
  },
  {
    "id": "estoque-confirmacao-de-produtos-estoque",
    "target": "estoque",
    "name": "Confirmação de produtos — Estoque",
    "group": "Solicitações",
    "fields": [],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": true,
    "help": "Separação, disponibilidade física ou retorno de itens no Estoque. Responsabilidade definitiva a confirmar. Campos obrigatórios aguardam o passo 1 do procedimento original. Descreva a solicitação nas observações."
  },
  {
    "id": "estoque-subida-de-mercadoria-para-a-loja",
    "target": "estoque",
    "name": "Subida de mercadoria para a loja",
    "group": "Solicitações",
    "fields": [],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": true,
    "help": "Campos obrigatórios aguardam o passo 1 do procedimento original. Descreva a solicitação nas observações."
  },
  {
    "id": "estoque-termo-de-cancelamento-estoque",
    "target": "estoque",
    "name": "Termo de cancelamento — Estoque",
    "group": "Solicitações",
    "fields": [],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": true,
    "help": "Separação, disponibilidade física ou retorno de itens no Estoque. Responsabilidade definitiva a confirmar. Campos obrigatórios aguardam o passo 1 do procedimento original. Descreva a solicitação nas observações."
  },
  {
    "id": "logistica-coleta-de-volume-na-transportadora",
    "target": "logistica",
    "name": "Coleta de volume na transportadora",
    "group": "Solicitações",
    "fields": [],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": true,
    "help": "Campos obrigatórios aguardam o passo 1 do procedimento original. Descreva a solicitação nas observações."
  },
  {
    "id": "logistica-entrega-de-mercadoria-na-cidade-ou-na-transportadora",
    "target": "logistica",
    "name": "Entrega de mercadoria na cidade ou na transportadora",
    "group": "Solicitações",
    "fields": [],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": true,
    "help": "Campos obrigatórios aguardam o passo 1 do procedimento original. Descreva a solicitação nas observações."
  },
  {
    "id": "logistica-conhecimento-de-frete",
    "target": "logistica",
    "name": "Conhecimento de frete",
    "group": "Solicitações",
    "fields": [],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": true,
    "help": "Campos obrigatórios aguardam o passo 1 do procedimento original. Descreva a solicitação nas observações."
  },
  {
    "id": "logistica-confirmacao-de-produto-logistica",
    "target": "logistica",
    "name": "Confirmação de produto — Logística",
    "group": "Solicitações",
    "fields": [],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": true,
    "help": "Transporte ou entrega. Responsabilidade definitiva a confirmar. Campos obrigatórios aguardam o passo 1 do procedimento original. Descreva a solicitação nas observações.",
    "owner": "Plínio"
  },
  {
    "id": "logistica-cotacao-de-frete",
    "target": "logistica",
    "name": "Cotação de frete",
    "group": "Solicitações",
    "fields": [],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": true,
    "help": "Campos obrigatórios aguardam o passo 1 do procedimento original. Descreva a solicitação nas observações.",
    "owner": "Plínio"
  },
  {
    "id": "logistica-rastreio-de-pedido",
    "target": "logistica",
    "name": "Rastreio de pedido",
    "group": "Solicitações",
    "fields": [],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": true,
    "help": "Campos obrigatórios aguardam o passo 1 do procedimento original. Descreva a solicitação nas observações.",
    "owner": "Plínio"
  },
  {
    "id": "logistica-termo-de-cancelamento-logistica",
    "target": "logistica",
    "name": "Termo de cancelamento — Logística",
    "group": "Solicitações",
    "fields": [],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": true,
    "help": "Transporte ou entrega. Responsabilidade definitiva a confirmar. Campos obrigatórios aguardam o passo 1 do procedimento original. Descreva a solicitação nas observações.",
    "owner": "Plínio"
  },
  {
    "id": "logistica-verificacao-de-ct-e",
    "target": "logistica",
    "name": "Verificação de CT-e",
    "group": "Solicitações",
    "fields": [],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": true,
    "help": "Campos obrigatórios aguardam o passo 1 do procedimento original. Descreva a solicitação nas observações.",
    "owner": "Plínio"
  },
  {
    "id": "entrada-etiquetas-erradas",
    "target": "entrada",
    "name": "Etiquetas erradas",
    "group": "Solicitações",
    "fields": [],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": true,
    "help": "Campos obrigatórios aguardam o passo 1 do procedimento original. Descreva a solicitação nas observações."
  },
  {
    "id": "contabilidade-verificacao-de-imposto",
    "target": "contabilidade",
    "name": "Verificação de imposto",
    "group": "Solicitações",
    "fields": [],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": true,
    "help": "Campos obrigatórios aguardam o passo 1 do procedimento original. Descreva a solicitação nas observações."
  },
  {
    "id": "contabilidade-bloqueio-de-produtos-nao-encontrados",
    "target": "contabilidade",
    "name": "Bloqueio de produtos não encontrados",
    "group": "Solicitações",
    "fields": [],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": true,
    "help": "Campos obrigatórios aguardam o passo 1 do procedimento original. Descreva a solicitação nas observações."
  },
  {
    "id": "garantia-falta-de-produto-no-pedido",
    "target": "garantia",
    "name": "Falta de produto no pedido",
    "group": "Solicitações",
    "fields": [],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": true,
    "help": "Campos obrigatórios aguardam o passo 1 do procedimento original. Descreva a solicitação nas observações."
  },
  {
    "id": "garantia-verificacao-de-emissao-de-nota-fiscal-de-devolucao",
    "target": "garantia",
    "name": "Verificação de emissão de nota fiscal de devolução",
    "group": "Solicitações",
    "fields": [],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": true,
    "help": "Campos obrigatórios aguardam o passo 1 do procedimento original. Descreva a solicitação nas observações."
  },
  {
    "id": "compras-cotacao-de-produtos",
    "target": "compras",
    "name": "Cotação de produtos",
    "group": "Solicitações",
    "fields": [],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": true,
    "help": "Campos obrigatórios aguardam o passo 1 do procedimento original. Descreva a solicitação nas observações."
  },
  {
    "id": "compras-descricao-de-produtos-no-sistema",
    "target": "compras",
    "name": "Descrição de produtos no sistema",
    "group": "Solicitações",
    "fields": [],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": true,
    "help": "Campos obrigatórios aguardam o passo 1 do procedimento original. Descreva a solicitação nas observações."
  },
  {
    "id": "compras-alteracao-de-quantidade-no-sistema",
    "target": "compras",
    "name": "Alteração de quantidade no sistema",
    "group": "Solicitações",
    "fields": [],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": true,
    "help": "Campos obrigatórios aguardam o passo 1 do procedimento original. Descreva a solicitação nas observações."
  },
  {
    "id": "compras-verificacao-de-produtos-comprados",
    "target": "compras",
    "name": "Verificação de produtos comprados",
    "group": "Solicitações",
    "fields": [],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": true,
    "help": "Campos obrigatórios aguardam o passo 1 do procedimento original. Descreva a solicitação nas observações."
  },
  {
    "id": "marketing-solicitacao-de-imagens",
    "target": "marketing",
    "name": "Solicitação de imagens",
    "group": "Solicitações",
    "fields": [],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": true,
    "help": "Campos obrigatórios aguardam o passo 1 do procedimento original. Descreva a solicitação nas observações."
  },
  {
    "id": "marketing-correcao-de-imagem-errada-no-sistema",
    "target": "marketing",
    "name": "Correção de imagem errada no sistema",
    "group": "Solicitações",
    "fields": [],
    "steps": [],
    "confidential": false,
    "sla": null,
    "pending": true,
    "help": "Campos obrigatórios aguardam o passo 1 do procedimento original. Descreva a solicitação nas observações."
  },
  {
    "id": "Arte padrão",
    "target": "marketing",
    "name": "Arte padrão",
    "group": "Materiais de Marketing",
    "fields": [],
    "steps": [
      "Descreva o material e anexe as referências disponíveis. A equipe confirma materiais e prazo."
    ],
    "confidential": false,
    "sla": null,
    "pending": false,
    "legacy": true
  },
  {
    "id": "Arte elaborada",
    "target": "marketing",
    "name": "Arte elaborada",
    "group": "Materiais de Marketing",
    "fields": [],
    "steps": [
      "Descreva o material e anexe as referências disponíveis. A equipe confirma materiais e prazo."
    ],
    "confidential": false,
    "sla": null,
    "pending": false,
    "legacy": true
  },
  {
    "id": "Vídeo",
    "target": "marketing",
    "name": "Vídeo",
    "group": "Materiais de Marketing",
    "fields": [],
    "steps": [
      "Descreva o material e anexe as referências disponíveis. A equipe confirma materiais e prazo."
    ],
    "confidential": false,
    "sla": null,
    "pending": false,
    "legacy": true
  },
  {
    "id": "financeiro-venda-no-cartao-sem-tef",
    "target": "financeiro",
    "group": "Solicitações",
    "name": "Venda no cartão sem TEF",
    "fields": [
      {
        "key": "loja",
        "label": "Loja solicitante",
        "type": "select",
        "options": [
          "Matriz Araguaína",
          "Marabá",
          "Parauapebas",
          "Canaã dos Carajás",
          "Imperatriz"
        ],
        "required": true
      },
      {
        "key": "pedido",
        "label": "Nº do pedido / orçamento",
        "type": "text",
        "required": true
      },
      {
        "key": "valor",
        "label": "Valor",
        "type": "money",
        "required": true
      },
      {
        "key": "parcelas_bandeira",
        "label": "Parcelas e bandeira",
        "type": "text",
        "required": true
      },
      {
        "key": "cliente",
        "label": "Código do cliente",
        "type": "text",
        "required": true
      },
      {
        "key": "rca",
        "label": "RCA",
        "type": "text",
        "required": true
      }
    ],
    "attachments": [
      {
        "key": "maquina",
        "label": "Foto do comprovante da máquina de cartão",
        "group": "Comprovantes",
        "sensitive": false,
        "required": true
      }
    ],
    "help": "Anexe o comprovante da máquina. Após Pagamento aprovado, use Pedir liberação no boleto.",
    "pending": false,
    "finance": true,
    "steps": [],
    "confidential": false
  }
];
const consumptionQuote=data.find(x=>x.id==='compras-cotacao-de-produtos');Object.assign(consumptionQuote,{pending:false,realRoute:'#compras/cotacoes',help:'Recebe itens encaminhados por Uso e consumo. Demais campos aguardam definição de Compras.',fields:[{id:'itens',key:'itens',label:'Produtos e quantidades',type:'items',required:true},{id:'filial',key:'filial',label:'Filial de destino',type:'select',options:['Matriz Araguaína','Marabá','Parauapebas','Canaã dos Carajás','Imperatriz'],required:true},{id:'origem',key:'origem',label:'Requisição de origem',type:'text',required:true},{id:'observacao',key:'observacao',label:'Observação',type:'text',required:false}]});
data.push({id:'requisicao-uso-consumo',name:'Requisição de uso e consumo',target:'estoque',group:'Uso e consumo',pending:false,realRoute:'#uso-consumo',help:'O painel acompanha; o registro oficial permanece na rotina 3424.',fields:[],steps:['Solicitação','Aprovação','Atendimento','Aceite']});
if(typeof module!=='undefined'&&module.exports)module.exports=data;else root.RefriCatalog=data;})(globalThis);
