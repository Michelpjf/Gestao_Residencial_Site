# Estado de execução — apresentação acadêmica 03/12/2026

## Escopo e status
- Solicitante priorizou a versão existente e a demonstração, sem funcionalidades novas ou deploy público.
- Base main: 6cae5ea. Branch publicada: fix/apresentacao-20261203. Versão funcional local homologada: eaa2495 (dependências e correção de roteamento Admin).
- Issues existentes: #31 e #32, ambas abertas; nenhuma PR criada; main preservada.
- Status: APROVADO para demonstração acadêmica local nos fluxos ensaiados; homologação remota/produção fora do escopo.

## Ambiente local
- Aplicação: http://127.0.0.1:3000, container bueno-apresentacao-app, imagem bueno-residence:apresentacao-eaa2495.
- Banco exclusivo de demonstração: bueno-apresentacao-db (PostgreSQL 17), volume bueno-apresentacao-20261203-data e rede bueno-apresentacao-20261203; banco sem porta publicada.
- Ambos containers com restart unless-stopped. Containers bueno-apresentacao-app-base e bueno-apresentacao-app-pre-admin-fix parados, preservados para rollback. Volume antigo preservado, vazio no exame. Nenhum ambiente remoto de domínio alterado.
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

## Homologação real Admin e fechamento local (28/11/2026)
- Admin autenticado: consulta dos três residenciais e configuração de vínculo. Bug real: PATCH de vínculo retornava 403 ROLE_READ_ONLY pela montagem global do middleware de unidades. Reproduzido por teste com ambos os módulos (2/7 falharam antes da correção). Commit eaa2495 restringe middleware às rotas de unidades; preserva RBAC de cada módulo. Lint e 156/156 backend após correção; frontend 70/70 na mesma base (não alterado), audit runtime 0 reportados, build Docker aprovado.
- Após substituir somente o container da aplicação, o botão Salvar vínculo retornou Alterações salvas. Mesmo nome e mesmo residencial A; auditoria confirmou 1 registro, previous_building_id = new_building_id. 10/10 testes autenticados Admin pós-fix (5 leituras 200, 4 cadastros 403, campo role indevido 400). Dashboard voltou com contagens esperadas. Nenhuma ampliação de permissão.
- Backup final local em Entrega_03-12-2026/bueno-demo-final-20261128.dump (23.824 bytes, SHA256 15AC6CF2EE72FBA5B6ECD3C11EBAF162E7B4460F897C950E77F904193F2C4980). Restore em PostgreSQL 17 descartável, rede none, sem porta e tmpfs: PASS 8 migrations, 3 residenciais, 8 unidades, 2 moradores, 2 contratos, 3 perfis, 1 auditoria. Containers finais saudáveis, escopo local loopback.

## Limites e próxima ação
- Gerente, Gestor e Admin autenticados e aprovados no roteiro local. Manter Docker Desktop ativo; o Supabase Auth e os recursos CDN dependem de internet. Não usar dados reais.
- Não fechar #31/#32 integralmente sem os aceites originais: HTTPS/homologação remota não executados. Branch e tag publicadas; sem PR/merge; main preservada. Antes da apresentação, confirmar /health e sessão na máquina que será utilizada. Não prometer ausência total de bugs.
- Credencial antiga publicada no README: tratar como comprometida. Não reproduzir, não usar em dados reais; revogação/rotação externa exige autorização específica. Não declarar produção pronta.
- Não repetir recuperação, migrations, seed ou build sem reconciliar estado. Não recriar banco, excluir volume, alterar main, implantar na internet ou expandir escopo.

## Congelamento da apresentação (28/11/2026)
- Tag anotada v0.1.0-apresentacao publicada e verificada no GitHub, resolve exatamente eaa2495ddf5a2588e20497fd6315ba2096da458e. Branch fix/apresentacao-20261203 publicada; main permanece 6cae5ea. Não mover a tag.
- Pacote portátil privado em pasta irmã Entrega_03-12-2026: arquivo TAR com imagens exatas da aplicação e PostgreSQL 17 Linux amd64, backup final fictício, configuração pública de autenticação, Recuperar-Apresentacao.ps1 e LEIA-ME.txt. Sem senhas no pacote; dados/artefatos não enviados ao GitHub. SHA256 das imagens e backup conferidos pelo script.
- Ensaio completo do pacote em rede e banco temporários, porta 3001, mesma máquina: importação de imagens, restauração, contagens, / e /health 200, /api/auth/context 401; saída 0 e recursos temporários removidos. Ambiente original intacto e saudável.
- Outra máquina física ainda não ensaiada; copiar pasta por meio privado, Docker Desktop Linux containers x64 e internet. GitHub Actions não registrou execução para esta branch no momento da consulta; testes e homologação locais são a evidência.
- Não iniciar novas funcionalidades até a apresentação. Reparos indispensáveis exigem revalidação e nova identificação, sem alterar tag existente. Dados novos não fazem parte do snapshot congelado.
