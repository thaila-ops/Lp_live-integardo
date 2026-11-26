# Captação — Live Urgência e Emergência

O formulário envia as inscrições para `POST /api/contatos`. No modo local, os dados são acrescentados a `data/leads.ndjson`. O painel local em `/leads.html` permite consultar e exportar os cadastros em CSV compatível com Excel.

## Desenvolvimento local

1. Instale as dependências com `npm install`.
2. Em um terminal, execute `npm run dev:api`.
3. Em outro terminal, execute `npm run dev`.
4. Abra o endereço indicado pelo Vite (neste projeto, normalmente `http://localhost:3000/enfermagem/`).

O proxy do Vite encaminha `/api` ao servidor local na porta 3002. Para consultar os dados, acesse `/leads.html` no mesmo endereço. Use cadastros fictícios em testes. O arquivo local contém dados pessoais; restrinja o acesso e apague-o quando não precisar mais dos registros.

## Integração com CRM

A integração Rubeus permanece desligada até a instituição confirmar URL-base, token, origem, tipo de evento e códigos do curso/oferta. Configure essas informações somente no servidor.
