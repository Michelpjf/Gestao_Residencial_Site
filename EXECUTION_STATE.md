# Estado de execução — apresentação acadêmica 03/12/2026

## Escopo e status
- Solicitante priorizou a versão existente e a demonstração, sem funcionalidades novas ou deploy público.
- Base main: 6cae5ea. Branch local: fix/apresentacao-20261203. Versão funcional candidata: dc1fb12 (somente lockfile de dependências).
- Issues existentes: #31 e #32, ambas abertas; nenhuma PR criada; main preservada.
- Status: PARCIAL — ambiente local recuperado; homologação autenticada no navegador depende da confirmação do login.

## Ambiente local
- Aplicação: http://127.0.0.1:3000, container bueno-apresentacao-app, imagem bueno-residence:apresentacao-dc1fb12.
- Banco exclusivo de demonstração: bueno-apresentacao-db (PostgreSQL 17), volume bueno-apresentacao-20261203-data e rede bueno-apresentacao-20261203; banco sem porta publicada.
- Ambos containers com restart unless-stopped. Container bueno-apresentacao-app-base parado, preservado para rollback. Volume antigo preservado, vazio no exame. Nenhum ambiente remoto de domínio alterado.
- Supabase Auth existente respondeu HTTP 200; painel confirmou as três contas acadêmicas, vinculadas apenas aos perfis do banco local fictício. Nenhuma alteração de conta no Supabase.

## Evidências 28/11/2026
- Lint e testes 156 backend + 70 frontend aprovados após atualização; build Docker real aprovado; npm audit --omit=dev: 0 vulnerabilidades reportadas. Auditoria de dependências de desenvolvimento ainda tem achados (fora do runtime).
- 8 migrations aplicadas; / e /health 200; /api/auth/context sem token 401; app e banco healthy após reinício.
- Testes diretos dos serviços com PostgreSQL real (não autenticação HTTP): listagem e escopo, criação/duplicidade de unidade, morador e escopo, contrato/conflito, geração DOCX e relatório/indicadores aprovados.
- Dados exclusivamente fictícios após reinício: 2 residenciais, 7 unidades, 1 morador, 1 contrato, 3 perfis de avaliação.

## Bloqueio e próxima ação
- Login real no navegador não comprovado; automação de credencial indisponível. Usuário deve autenticar a conta Gerente da apresentação no endereço local sem transmitir senha no chat.
- Confirmar sessão, frontend, cadastro e recarga, download DOCX, dashboard, logout e acesso negado com Gestor; corrigir falhas reproduzidas, retestar e fechar #31/#32 apenas com evidência.
- Credencial antiga publicada no README: tratar como comprometida. Não reproduzir, não usar em dados reais; revogação/rotação externa exige autorização específica. Não declarar produção pronta.
- Não repetir recuperação, migrations, seed ou build sem reconciliar estado. Não recriar banco, excluir volume, alterar main, implantar na internet ou expandir escopo.
