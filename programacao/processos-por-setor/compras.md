# Compras

## Fluxo Recebimento de Produtos

Etapas:

1. Compras: Digitar o pedido de compra normal / bonificado (COMPRA.03.1 / 03.2). Verificar se o item está cadastrado; caso não, executar CAD.01.
2. Compras: Aguardar o faturamento do fornecedor.
3. Compras: Precificar conforme COMPRA.15.

Campos do pedido:

- Documento / transação

## Cadastro Departamento

Etapas:

1. Acesse a rotina 513 e clique o botão Incluir;
2. Preencha as informações da tela de cadastro e clique o botão Salvar.

Campos do pedido:

- Código do produto

## Cadastro Seção

Etapas:

1. Acesse a rotina 571 e clique o botão Incluir;
2. Preencha os campos: Nome, Cód. Depto e Clique Salvar

## Cadastro de Marca

Etapas:

1. Acesse a rotina 564 e clique Novo registro;
2. Informe o código (se preferir) e a Descrição;

Campos do pedido:

- Código do produto

## Cadastro Fornecedor

Etapas:

1. 1. Clique em Novo registro;
2. 2. Informe os dados obrigatórios marcados com (**) ;
3. 3. Campo Tipo Fornecedor deverá ser preenchido igualmente será tributado na 212 pelo tipo do Fornecedor;
4. 4. Campo Revenda, informar Revenda, transportadora ou de Consumo;
5. 5. Ao clicar em Salvar, caso seja detectadas informações divergentes no cadastro, ou a inexistência de dados definidos como obrigatórios, o alerta de Exceções no Cadastro será exibido. Realize duplo clique na exceção apresentada para que a tela siga diretamente para o campo alertado e realize a correção.
6. Preencher os dados obrigatórios e clique em salvar.
7. Clique em Salvar

Campos do pedido:

- Código do cliente
- Código do fornecedor

## Cadastro Fornecedor x Produto

Etapas:

1. Clique em ;
2. Informe o Código do Produto Interno e qual o Fornecedor que realiza a compra;
3. Clique em OK para concluir

Campos do pedido:

- Código do fornecedor
- Código do produto
- Número do pedido / orçamento

## Descrição Reduzida

Etapas:

1. Conferir o procedimento e registrar o resultado conforme as orientações do manual.

## Consultar Estoque / Compra / Venda

Etapas:

1. Clique em Imprimir e em Imprimir novamente;

Campos do pedido:

- Código do fornecedor
- Código do produto
- Valor registrado
- Início do período
- Fim do período

## Digitar Pedido de Compra Normal

Etapas:

1. -

Campos do pedido:

- Código do fornecedor
- Código do produto
- Número do pedido / orçamento
- Número da nota fiscal
- Valor registrado
- Quantidade

## Digitar Pedido de Compra Bonificado

Etapas:

1. Conferir o procedimento e registrar o resultado conforme as orientações do manual.

Campos do pedido:

- Código do fornecedor
- Código do produto
- Número da nota fiscal
- Valor registrado

## Manifestar Recebimento NF-e

Etapas:

1. Selecione as notas que deseja manifestar e informe o tipo de Manifestação desejada e clique em Próximo;
2. Para baixar o XML selecione na opção Exportar XML na tela principal da rotina;
3. Informe os Filtros necessários e clique em Pesquisa. Selecione os XML’s desejados e clique em Exportar e informe o local para a gravação dos arquivos.

Campos do pedido:

- Início do período
- Fim do período
- Documento / transação

## Vincular Pré Entrada

Etapas:

1. Conferir o procedimento e registrar o resultado conforme as orientações do manual.

Campos do pedido:

- Quantidade

## Efetivar Entrada Mercadoria


Campos do pedido:

- Documento / transação

## Emitir Espelho de Entrada

Etapas:

1. Na rotina também tem a opção de visualizar as Pré Entradas de notas fiscais importados para conferência de impostos antes mesmo de ser dada a entrada, evitando assim retrabalhos visto que o cancelamento afeta diretamente a logística.

Campos do pedido:

- Número da nota fiscal

## Cancelar Nota Fiscal de Entrada

Etapas:

1. Informe filial e número da transação e clique em Pesquisa;
2. Selecione a nota desejada e clique em Cancelar NF;
3. Informe o motivo do cancelamento e respondas os questionamentos.

Campos do pedido:

- Número da nota fiscal
- Documento / transação

## Consultar Excesso Estoque

Etapas:

1. 1 - Qt. Giro dia: 3,67 (média da qtd vendida nos últimos 90 dias mostrados nos campos Ant.1, Ant.2, Ant.3)
2. 2 - Qt. Est. Disp.: 2.860 (estoque disponível, deduzindo reservado, indenizado, etc)
3. 3 - Est. Dias: 2.860/3,67= 779,29 o estoque atual dá para vender em 779 dias
4. 4 - Qt. Ideal: 3,67 * 51 = 187,17 (o 21 é o prazo de entrega + tempo de reposição 30 = 51) * 3 (Qt de Dias Ideal informada na parte superior da tela) resultando assim a quantidade de estoque ideal que deveria ter hoje, ou seja, está em excesso, pois deveria ter apenas 561,51.
5. 5 – Qtde e Vl Excesso C.Fin: = 2.860 (Estoque Atual) - 561,51(Qt Ideal) = 2.298,49 (é o quantidade e o valor que está em excesso).
6. 6 – Vl. Total Excesso c.Fin: Valor total do excesso e % sobre o estoque total.

Campos do pedido:

- Código do produto
- Valor registrado
- Quantidade

## Falta de Estoque

Etapas:

1. Conferir o procedimento e registrar o resultado conforme as orientações do manual.

Campos do pedido:

- Código do produto

## Consultar Produto Sem Venda

Etapas:

1. Ao selecionar a opção A partir de X dias e informar uma quantidade de dias no campo Qtde em Dias a rotina irá pegar a data de hoje menos a data de última saída do produto. A quantidade de dias encontrada irá comparar com a quantidade informada no campo Qtde em dias e irá trazer todos os produtos que não tiveram vendas com quantidade de dias maior ou igual ao informado no campo Qtde em dias.

Campos do pedido:

- Código do produto
- Número do pedido / orçamento
- Quantidade
- Início do período
- Fim do período

## Resumo de Faturamento

Etapas:

1. Conferir o procedimento e registrar o resultado conforme as orientações do manual.

Campos do pedido:

- Código do cliente
- Código do fornecedor
- Código do produto
- Número da nota fiscal
- Valor registrado
- Quantidade
- Início do período
- Fim do período

## Inserir Verbas

Etapas:

1. Clique o botão Incluir e Selecione o Tipo de Verba:
2. Informe os campos  Filial, Fornecedor, Dt. Vencto e Valor Verba;
3. Selecione a Forma de Pagamento;
4. Preencha o Histórico;
5. Clique Confirmar;
6. Informar se deseja atualizar no Cadastro do Fornecedor os dados do Representante;

Campos do pedido:

- Código do fornecedor
- Código do produto
- Valor registrado

## Envio E-mail Confirmação Verba

Etapas:

1. Para padronizarmos o envio da verba para o fornecedor e facilitar consultas caso seja necessário, o e-mail após a negociação da verba deverá ser feito seguindo as normativas:

Campos do pedido:

- Código do fornecedor
- Número da nota fiscal
- Valor registrado
- Vencimento

## Extrato de Verbas

Etapas:

1. Preencha o campo Filial em seguida preencha os demais campos conforme necessidade;
2. Informe o Período, podendo ser de lançamento ou vencimento;
3. Clique em Imprimir para ser visualizado o relatório.

Campos do pedido:

- Código do fornecedor
- Valor registrado
- Início do período
- Fim do período
- Vencimento
