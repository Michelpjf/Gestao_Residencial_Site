# Estado de execução — apresentação acadêmica 03/12/2026

## Escopo e status
- Solicitante priorizou a versão existente e a demonstração, sem funcionalidades novas ou deploy público.
- Base main: 6cae5ea. Branch local: fix/apresentacao-20261203. Versão funcional candidata: dc1fb12 (somente lockfile de dependências).
- Issues existentes: #31 e #32, ambas abertas; nenhuma PR criada; main preservada.
- Status: PARCIAL — jornada principal Gerente e isolamento Gestor aprovados; Admin e entrega final pendentes.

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

## Homologação real Gerente (28/11/2026)
- Login real no navegador confirmado. Cadastros de residencial C, unidade 401, morador fictício e contrato 002 realizados pela interface; download DOCX confirmado no disco (34.449 bytes, word/document.xml presente). Dashboard após reload: 3 residenciais, 8 unidades, 6 vagas, 2 ocupadas, 2 moradores e 2 contratos vigentes. Logout e reload retornaram à tela de login. Corrigidos nomes com acentuação corrompida exclusivamente no seed local; novos cadastros acentuados preservados.
- Backup local em pasta irmã Entrega_03-12-2026/bueno-demo-20261128.dump (23.688 bytes, SHA256 3DA7E1F678AA90729B3A99D24DA2A95C5BF422A6CE790443E9B03945481BC42C); leitura do arquivo via pg_restore aprovada, restauração real ainda não testada.

## Homologação real Gestor (28/11/2026)
- Login real confirmado; dashboard, residenciais, unidades, moradores e contratos limitados ao Residencial A. Ausência de controles de criação de residencial/unidade e configurações administrativas conforme perfil.
- 10/10 verificações diretas pelo cliente autenticado no navegador: unidades próprias 200; listagem B/C 403; detalhe de unidade e morador C 404; rota administrativa 403; contrato próprio e DOCX 200; contrato e DOCX de C 404. Nenhum token coletado; nenhuma alteração de autorização. Logout aprovado.

## Bloqueio e próxima ação
- Gerente e Gestor PASS. Login Admin depende da entrada manual da senha pelo usuario. Nao solicitar senha no chat.
- Validar Admin, leitura e configuracao; preservar dados existentes; fechar #31/#32 somente se seus aceites forem comprovados (HTTPS nao homologado no ambiente local).
- Credencial antiga publicada no README: tratar como comprometida. Não reproduzir, não usar em dados reais; revogação/rotação externa exige autorização específica. Não declarar produção pronta.
- Não repetir recuperação, migrations, seed ou build sem reconciliar estado. Não recriar banco, excluir volume, alterar main, implantar na internet ou expandir escopo.
