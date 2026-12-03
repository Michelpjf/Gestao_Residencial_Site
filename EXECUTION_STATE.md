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

## Implantação acadêmica remota autorizada em 03/12/2026
- Titular solicitou restabelecer com urgência o endereço original https://bueno.129.148.39.21.sslip.io. Este pedido substitui a limitação anterior de entrega somente local para este ambiente acadêmico.
- Coolify Bueno Residence / production, aplicação bueno-residence-web pnz0y43wr3tsbc2tw1qwyzxa e PostgreSQL existente bueno-residence-db. Domínio, banco, configuração de autenticação e demais recursos preservados. Não restaurar snapshot local sobre o banco remoto.
- Backup remoto pré-deploy: execução 1, 03/12 18:58:34 UTC, 23,54 KB, Success, armazenamento local Coolify. Agendamento criado apenas para executar o backup e desativado depois, arquivo mantido. Restauração remota não ensaiada.
- Git Source passou de main/HEAD para fix/apresentacao-20261203 com SHA fixo eaa2495ddf5a2588e20497fd6315ba2096da458e. Deploy qtzzsuj6er4gsouixjhpqas6 iniciado 18:59:54 UTC, Success; build e rolling update concluídos; container saudável. Sem alterações no código, tag, main, schema, credenciais ou outros serviços.
- Pós-deploy: HTTPS/TLS validado, / e /health 200, /api/auth/context sem token 401. Consulta somente leitura via aplicação nova confirmou conexão ao PostgreSQL e 8 migrations, 2 residenciais, 11 unidades, 3 moradores, 3 contratos, 4 perfis. Sem cópia/alteração de registros. Dados remotos distintos do ensaio local.
- Login e jornada autenticada no endereço público ainda dependem da validação com a conta acadêmica pelo titular. Não declarar produção definitiva nem ausência total de bugs; pendência de credencial antiga permanece. Não duplicar deploy ou substituir banco.

## Correção urgente de navegação — 03/12/2026
- Titular relatou botões sem ação (Voltar aos Residenciais era exemplo) e solicitou indicadores do dashboard clicáveis. Inventariados botões, links, formulários e eventos de todas as telas do MVP.
- Commit funcional 5147f9f: navegação centralizada, restauração da lista de residenciais, limpeza de seleção/filtros, oito indicadores com destinos filtrados, resumo com links para detalhes, Novo Contrato leva ao formulário, fechamento de detalhes invalida consultas antigas. Controles respeitam permissões existentes; nenhum ajuste de backend, banco ou credencial.
- Lint frontend/backend e testes 71 frontend + 156 backend PASS. Deploy Coolify gypxx11qdehsxhlbmrsdxoqa Success em 03/12 19:16:31 UTC, SHA fixo 5147f9f2da92302f50e8c2b9dece8a44ac31844c, mesmo domínio e banco; container healthy. Tag v0.1.0-apresentacao anterior preservada.
- Navegador público, sessão Admin existente: 8/8 indicadores, total 11 unidades/vagas 10/ocupadas 1, agendados vazio, vigentes 2, moradores ativos e arquivados com filtros corretos; retorno via botão e menu lateral; atalhos da tabela para residencial, unidade, morador e contrato; fechamento de detalhes; configurações exibem Salvar vínculo. Nenhuma mutação de registros no ensaio.
- Não afirmar que todos os botões foram clicados em todos os perfis: cadastros/arquivamento, gravação de vínculo, download e perfis Gerente/Gestor não foram reexecutados no ambiente público nesta revisão. Fluxos anteriores e testes automatizados preservados. Próxima ação: teste do titular no site público. Ambiente local e pacote antigo continuam como contingência.

## Diagnóstico de regressão — 03/12/2026
- Escopo solicitado: diagnóstico amplo do MVP, sem alteração funcional ou de banco público. Versão executável remota 5147f9f confirmada por HTML/JS e sessão real. HTTPS 200, health 200, autenticação sem sessão 401; árvore limpa antes do ensaio.
- Gestor autenticado no site público: escopo de um residencial, oito unidades (sete vagas e uma ocupada), retorno/menu, filtros de contratos, atalho Novo Contrato, configurações negadas 403. Download real pelo botão, DOCX 34.430 bytes, estrutura Word válida. Evidências Admin dos oito indicadores e detalhes da mesma versão na seção anterior. Sem alterações de registros públicos.
- Build Docker da versão atual e lint/testes novamente aprovados (71 frontend, 156 backend), npm audit runtime 0 achados. Cópia temporária isolada restaurada do backup fictício: 10 verificações de serviços reais/PostgreSQL aprovadas (cadastro/renomeação, duplicidades, unidades individual/lote, escopo, morador, contrato sequencial, conteúdo XML DOCX, arquivamento, relatório). Reinício e persistência aprovados. Recursos temporários removidos; contingência anterior intacta.
- ACHADO ALTO: criação simultânea de contratos pode aceitar períodos sobrepostos para a mesma unidade. Reproduzido em PostgreSQL isolado: duas solicitações concorrentes criaram dois contratos; bloqueio sequencial correto. Há sobreposição preexistente observada no ambiente de demonstração remoto, origem não determinada. Não corrigir dados sem decisão explícita. Necessário teste de integração concorrente e correção transacional.
- ACHADO UX: botão Salvar Contrato permanece habilitado quando não há moradores ativos disponíveis; lista de titular está desabilitada. Corrigir estado do formulário e prevenir submissão sem titular.
- Limites: operações de escrita da versão atual testadas em serviços reais isolados, não todos os cliques de escrita em todos os perfis públicos; falhas artificiais de rede, responsividade completa e inspeção visual Word não reensaiadas. Credencial antiga publicada no README continua risco conhecido. Issues 31/32 permanecem abertas. Não declarar ausência de bugs nem produção definitiva.

## Saída, cancelamento e liberação de unidade — 03/12/2026
- Titular aprovou fluxo de saída com data e motivo, encerramento/cancelamento e arquivamento, preservando histórico e liberando unidade somente se não houver outro contrato.
- Correção prévia ac82005 (implantada): concorrência da criação de contratos serializada e formulário sem titular bloqueado; 229 testes e reprodução PostgreSQL aprovados. Word revisado visualmente em seis páginas; ajuste cosmético do título DA MULTA não aplicado por bloqueio de arquivo, candidato fora do repositório. Credenciais não alteradas por decisão do titular.
- Commit funcional 39a4007db6c0de7ebb9b30e4fcd6619994090dc8, migration 009 aditiva, campos de saída/fechamento com data, razão, timestamp e usuário responsável. POST /api/tenants/:id/departure permitido Gerente/Gestor com escopo. Contratos com início posterior à data de saída são cancelados; em andamento são encerrados; data efetiva libera a unidade nesse dia. Datas originais preservadas para DOCX. Arquivamento legado bloqueia contratos em aberto. Não reativar automaticamente; não cancelar contratos de terceiros na mesma unidade.
- QA isolada: migration 009 aplicada e reaplicação idempotente, saída vigente + cancelamento futuro, escopo, data inválida, arquivamento, relatório, histórico e DOCX aprovados. Lint e 162 backend + 72 frontend PASS, build Docker PASS.
- Backup remoto 2 Success 03/12 20:00:20 UTC, 23,54 KB, schedule permaneceu desabilitado. Migration 009 aplicada com checksum Git verificado (ledger 9). Deploy m3g9fkmmwecnyoilufrdx5kl Success 03/12 20:01:43 UTC, container healthy. HTTPS, health 200, rota de saída não autenticada 401, HTML/JS e novo formulário publicados confirmados.
- Contratos 001 e 002 do Bloco A / 101, titulares arquivados em 29/09/2026 antes do início previsto (01/10), mas sem saída efetiva registrada. Não inferir saída física nem atribuir ação a usuário sem sessão real. Não apagar registros. Próxima ação: autenticar Gerente/Gestor e regularizar cancelamento dos registros de homologação com data/motivo confirmados; retestar UI pública e perfis. Não reverter para aplicação antiga depois de registrar encerramentos sem avaliar compatibilidade de ocupação.
