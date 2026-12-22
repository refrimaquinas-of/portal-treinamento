# Devoluções e Garantias

## Consultar Pedido de Venda

Etapas:

1. Para verificar antes de realizar a devolução do cliente se o produto se encontra em período de devolução ou garantia, vamos consultar a venda antes de iniciar o processo.
2. Ao clicar no botão Mov.Pedido será exibido todos os movimentos do pedido, desde a digitação até o faturamento e qual data e operador executou conforme exemplo abaixo:
3. Para imprimir um relatório com os pedidos acesse a aba Opções de Relatórios, escolha um layout e clique em Imprimir.

Campos do pedido:

- Código do cliente
- Código do produto
- Número do pedido / orçamento
- Início do período
- Fim do período

## Devolução de Cliente por Garantia

Etapas:

1. Para realizar a devolução de clientes com Garantia acesse a rotina 1346 e siga as orientações abaixo:
2. 1. Clique o botão Novo;
3. 2. Informe a Filial, Tipo Entrada = Devolução Normal e o Motivo Devolução;
4. 3. Informe Não para Gerar Núm.Nfe e digite o Nº NF , Série, Modelo = 55 e Data de Emissão da NF-e. Se não tiver a nota do cliente deixe marcado como Sim para gerar número próprio;
5. 4. Infome o NF Venda conforme pesquisado na R 335;
6. 5. Marque a Flag Entrada de Garantia;
7. 6. Será exibida a venda, selecione o item desejado e clique 2x ou caso seja total, clique em Sel. Todos Itens
8. 7. Informar a Qt.Devolução, caso o produto não consiga ser revendido informar na Qt.Avaria;
9. 8. Clique em Confirmar para voltar a tela anterior;
10. 9. Caso necessário informar outro item, clique novamente 2x e repita o processo 7 e 8;
11. 10. Na aba dados de transporte informe que o frete é CIF e o volume = 1
12. 11. Clique 2x na linha exibida;
13. 22. Marque conforme a imagem ao lado para gerar Crédito ao Cliente, caso vá trocar a peça informar no campo Forma de Pagamento = Produto e seguir para o manual GARANTIA.04;
14. 23. No campo Obs.: informe: Motivo aceite garantia
15. 24. Clique em Confirmar;
16. 25. Informar o Crédito para liberação do crédito gerado.

Campos do pedido:

- Código do cliente
- Código do produto
- Número da nota fiscal

## Acompanhar Garantia

Etapas:

1. 1. Preencha os Filtros de pesquisa conforme necessidade e clique o botão Pesquisar;
2. 2. Verifique os resultados exibidos na planilha;3. Clique  no botão Movimentações Relacionadas, caso queira exibir os detalhes das movimentação da garantia selecionada;
3. 4. Dê 2 cliques na garantia para mais detalhes;
4. 5. Informar se Enviar Fornecedor ou não;
5. 6. Forma de Pagto: Produto ou Crédito; (caso não tenha gerado o credito na devolução é possível ao selecionar credito e pagamento imediato gerar o credito;
6. 7. Clique em Confirmar para concluir.

Campos do pedido:

- Código do fornecedor
- Código do produto

## Enviar Garantia Fornecedor

Etapas:

1. 1. Acesse a rotina 3341 e clique o botão Incluir;
2. 2. Na tela Pesquisar informe o campo Filial e Fornecedor;
3. 3. Clique o botão Buscar Garantias;
4. 4. Na planilha de Cadastro selecione a(s) garantia(s) desejada(s) na coluna e clique o botão Gravar;
5. 5. Clique Pesquisar, para visualizar as remessas geradas;
6. 6. Caso necessite editar o cadastro realizado, selecione a remessa desejada e clique em Editar;7. Após ter certeza dos itens a serem devolvidos fornecedor, clique em Gerar Pré-Devolução
7. 8. Informe a Filial e o Fornecedor;
8. 9. Clique em Pesquisar;
9. 10. Selecione as remessas a serem devolvidas;
10. 11. Clique em Gerar;
11. 12. Dê o OK para finalizar

Campos do pedido:

- Código do fornecedor

## Cadastro Fornecedor

Etapas:

1. Preencher os dados obrigatórios e clique em salvar.
2. Clique em Salvar

Campos do pedido:

- Código do cliente
- Código do fornecedor

## Manifestar Recebimento NF-e

Etapas:

1. Selecione as notas que deseja manifestar e informe o tipo de Manifestação desejada e clique em Próximo;
2. Para baixar o XML selecione na opção Exportar XML na tela principal da rotina;
3. Informe os Filtros necessários e clique em Pesquisa. Selecione os XML’s desejados e clique em Exportar e informe o local para a gravação dos arquivos.

Campos do pedido:

- Início do período
- Fim do período
- Documento / transação

## Inserir Verbas

Etapas:

1. Utilize a rotina 1801 para inclusão de verba ao fornecedor, ou seja, um débito do fornecedor para com a empresa.
2. Clique o botão Incluir e Selecione o Tipo de Verba:
3. Informe os campos  Filial, Fornecedor, Dt. Vencto e Valor Verba;
4. Selecione a Forma de Pagamento;
5. Preencha o Histórico;
6. Clique Confirmar;
7. Informar se deseja atualizar no Cadastro do Fornecedor os dados do Representante;

Campos do pedido:

- Código do fornecedor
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
