# Token Year · Seu 2026 com IA

<details>
<summary>🌐 Idiomas (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · **Português** · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[Abrir o Token Year](https://year.modelcost-ai.com/?lang=pt) · [ModelCost](https://modelcost-ai.com/?lang=pt) · [ModelCost no GitHub](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.pt.md)

Até que horas você ficou conversando com a IA? Em que dia usou mais tokens? Qual modelo você sempre voltava a usar? O Token Year transforma o histórico de sessões do seu computador em um relatório de 2026 que você pode ler offline.

![Um trem ao luar](../../public/art/cover.webp)

O site e o relatório offline escolhem o idioma de acordo com as preferências do navegador. Escolha entre 39 idiomas e variantes regionais no canto superior direito ou acrescente `?lang=en`, `?lang=zh` ou `?lang=ja` à URL. Mudar de idioma dispensa uma nova varredura. Suas notas permanecem no idioma em que você as escreveu.

<details>
<summary>Início rápido</summary>

Use o computador onde suas sessões estão salvas. Instale o Git, o Node.js 24 e o npm. A análise opcional dos pedidos iniciais exige Python 3.11 ou superior.

É preciso ter acesso à internet para instalar as dependências. Depois, você pode gerar o relatório offline, sem entrar em uma conta.

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

Abra `my-year/token-year-2026.html` no Chrome ou no Edge. Selecione um dia no mapa de calor para explorar o uso hora a hora.

A mesma varredura também gera um relatório de custos separado em `my-year/cost-year-2026.html`.

Para executar de novo, escolha outra pasta de saída. Este exemplo pula a análise das mensagens, mas lê os eventos das sessões para contar os tokens.

```sh
node cli.mjs --out ./my-year/second --no-text
```

### O que entra na contagem

Os totais incluem o uso registrado de tokens de entrada, saída e cache, inclusive em segundo plano. Arquivos excluídos e sessões salvas apenas na nuvem podem deixar lacunas.

O custo estimado da API pode diferir do valor da sua fatura.

### Privacidade

Mantenha os dois arquivos HTML e o JSON completo em sigilo. Se decidir participar do ranking, revise e envie apenas `my-year/token-year-2026.entry.json`.

### Prompt para um assistente de IA local

Use um assistente que mantenha o conteúdo dos arquivos e a saída do terminal no seu computador. Caso contrário, execute os comandos por conta própria.

```text
Siga o guia em https://github.com/Han-1413141/token-year para gerar minha retrospectiva de 2026 do Token Year neste computador.
Verifique as dependências, examine offline as sessões locais compatíveis e abra o arquivo token-year-2026.html.
Resuma o total de tokens, meu dia mais ativo, o modelo mais usado e as lacunas nos dados.
Não envie meus dados a nenhum destino nem me inscreva no ranking.
Gere token-year-2026.html e cost-year-2026.html em uma única varredura. Forneça links locais clicáveis para os dois relatórios sem enviar nenhum arquivo.
```

</details>

## Gere seu relatório

No computador que contém seu histórico de sessões, baixe ou clone o [Token Year](https://github.com/Han-1413141/token-year). Abra o diretório do projeto em um terminal. Use o Node.js 24 e o npm. A análise opcional das primeiras solicitações usa o Python 3.11+ com a biblioteca padrão. A instalação das dependências exige acesso à internet. A geração do relatório lê os registros locais onde estão, funciona offline e dispensa login.

```sh
npm ci
npm start
```

Abra `my-year/token-year-2026.html` no Chrome ou no Edge. Use as teclas de seta ou as paradas na parte inferior para mudar de capítulo. Clique em uma contagem de tokens para ver o número exato. Coloque o foco no mapa de calor e use as setas para mudar de data. Clique em um dia com atividade ou pressione Enter para ver os detalhes. Depois, passe o ponteiro sobre o gráfico ou use as setas para a esquerda e para a direita para explorar cada hora.

Mantenha os quatro arquivos no seu computador, fora de repositórios públicos.

| Arquivo em `my-year/` | Conteúdo |
| --- | --- |
| `token-year-2026.html` | Relatório de uso · Relatório interativo autônomo |
| `cost-year-2026.html` | Estimativa de custo anual · AgentRates |
| `token-year-2026.json` | Estatísticas completas e notas privadas |
| `token-year-2026.entry.json` | Apenas os totais anuais, por modelo e de atividade que podem entrar na classificação opcional |

**Histórico de uso dos modelos** · Relatório anual de Tokens + Relatório anual de custos

Modelos　/　Primeiro uso　/　Último uso　/　Dias com registros　/　Tokens usados　/　Custo estimado

Os dias em que o modelo foi usado aparecem em destaque. Os horários seguem o fuso horário local do momento em que o relatório foi gerado.

Escolha um novo diretório de saída a cada execução. A CLI protege os relatórios existentes contra gravação por cima.

```sh
node cli.mjs --out ./my-year/second --no-text
node cli.mjs --home /path/to/profile --out ./my-year/another
```

Por padrão, a varredura usa sua pasta pessoal e respeita `CODEX_HOME` para o Codex. Use `--home` para selecionar um perfil existente. Use `--no-text` para pular a análise das mensagens, incluindo contagens de caracteres, expressões, categorias das primeiras solicitações e métricas relacionadas do diário. A contagem de tokens ainda exige a leitura dos eventos das sessões.

### Copie este prompt para um assistente de IA local

Use um assistente capaz de manter os dados privados no seu computador. Se ele enviar o conteúdo dos arquivos ou a saída do terminal a um serviço na nuvem, execute você mesmo os comandos acima.

> Gere meu relatório Token Year de 2026 neste computador usando https://github.com/Han-1413141/token-year. Revise o código e as dependências, verifique o Node.js 24 e o Python 3.11+ opcional e siga o README. Faça uma varredura offline de todas as ferramentas locais de IA compatíveis, incluindo sessões compactadas e arquivadas, e elimine duplicatas sempre que possível. Gere primeiro os dois arquivos HTML, o JSON completo e o arquivo separado token-year-2026.entry.json. Use os horários registrados e as ferramentas para confirmar qual mensagem enviei mais tarde da noite e quais foram as principais tarefas do dia de maior uso. Para mensagens curtas de continuação, consulte apenas o histórico da mesma conversa. Exclua das minhas mensagens os repasses entre assistentes, as execuções agendadas e as continuações em segundo plano. Se conseguir verificar os detalhes, use --memories e um novo diretório de saída para descrever as tarefas e os momentos decisivos com suas próprias palavras. Mantenha os repasses e as execuções agendadas na seção de atividades em segundo plano. Abra o arquivo token-year-2026.html em português. Resuma o total anual de tokens, a data, a hora e a tarefa daquela mensagem, o dia de maior uso com seu principal modelo e horários de pico, o pico de ontem, o modelo mais usado e a cobertura dos dados. Estime o custo equivalente da API em CNY por modelo, entrada, cache e saída. Inclua a cobertura e a data dos preços. Analise localmente as expressões, as primeiras solicitações, os resumos de tarefas, o esforço de raciocínio, os modos de colaboração e o VBTI. Omita tudo o que não tiver comprovação. Nunca envie registros, conversas, relatórios ou informações pessoais para outro lugar. Não me inclua na classificação. Gere token-year-2026.html e cost-year-2026.html em uma única varredura. Forneça links locais clicáveis para os dois relatórios sem enviar nenhum arquivo.

## O que a varredura consegue identificar

O [Tokscale](https://github.com/junhoyeo/tokscale) 4.30.0 funciona offline com clientes como Claude Code, OpenCode, DeepSeek Harness, Cursor, Gemini CLI, Copilot, Antigravity, Qwen, Kimi, Trae e WorkBuddy. Para cada dia, os totais diários e por hora são comparados e o uso é contado uma única vez. Synthetic é um canal inferido a partir de outros clientes e não acrescenta um total separado. O Codex e o SClaw usam analisadores locais próprios.

- A varredura do Codex abrange `sessions`, `archived_sessions`, arquivos compactados e diretórios migrados organizados por data. Ela prioriza os registros de respostas, elimina duplicatas pelo ID da resposta e ignora instantâneos antigos em conversas com registros de respostas. Para sessões que só têm dados no formato antigo, usa `token_count`. Formatos mistos, IDs ausentes ou registros danificados podem causar omissões ou duplicações.
- Os totais incluem a atividade registrada de entrada, saída e cache, inclusive o trabalho em segundo plano e de subagentes. Os tokens de raciocínio e de cache já incluídos em um total são contados uma única vez. Esses números representam o uso registrado. Consulte as faturas dos provedores para conferir as cobranças reais.
- O histórico disponível apenas na nuvem, os registros do Cursor fora do cache, os campos de uso ausentes e os arquivos excluídos podem deixar lacunas. A primeira varredura pode demorar se houver muitos dados. Aguarde a conclusão antes de abrir o relatório.

### Importe dados de outra ferramenta

Informe a data e a hora com o fuso horário, o cliente, o modelo e o total de tokens já calculado. O texto das mensagens é dispensável. Acrescente apenas eventos ausentes da varredura. O importador não consegue eliminar duplicatas entre fontes de forma confiável.

Para estimar o custo, inclua `tokens` com componentes sem sobreposição cuja soma seja `total`. Campos omitidos valem 0. Um total sem detalhamento conta apenas como uso, sem preço.

```json
[{
  "timestamp": "2026-12-30T21:20:00+08:00",
  "client": "My CLI",
  "model": "gpt-6.3-astra",
  "total": 182900,
  "tokens": {
    "input": 10000,
    "cacheRead": 170000,
    "cacheWrite": 0,
    "output": 2500,
    "reasoning": 400
  }
}]
```

Use o primeiro comando para combinar fontes ou o segundo para usar apenas os dados importados.

```sh
node cli.mjs --extra usage.json --out my-year/combined
node cli.mjs --extra usage.json --extra-only --out my-year/import
```

## Notas privadas

Ao executar `npm start`, o programa também cria notas a partir das mensagens identificadas como suas no Codex, Claude Code, WorkBuddy, DSH, OpenCode, MiMo Code e SClaw. Clientes com dados apenas de uso também entram no calendário e nos picos. As regras de palavras-chave cobrem principalmente chinês e inglês. As notas automáticas usam temas e rótulos de detalhes predefinidos, além de horários e, quando possível, uma linha do tempo expansível. A classificação de uma tarefa pode estar errada.

- Uma mensagem curta como “continue” pode aproveitar até 12 horas de contexto da mesma conversa no mesmo cliente. Se a busca passar da meia-noite, pode retroceder até as 18:00 da véspera. Se o tema estiver incerto, o relatório pode mostrar apenas o horário.
- No dia de maior uso, cada mensagem classificável conta para um único tema. Os dois temas mais frequentes descrevem o que você discutiu. A quantidade de mensagens não indica quantos tokens cada tarefa consumiu.
- Os repasses entre assistentes e os trabalhos agendados aparecem à parte quando os horários são conhecidos.

### Acrescente detalhes verificados

Compare `activity.latestMessage`, `activity.background`, `peak` e `dates[peak]` do JSON completo com os registros locais. Salve uma ou mais notas correspondentes em um arquivo privado como `.local/story.memories.json`. O exemplo abaixo é fictício.

```json
{
  "latest": {
    "date": "2026-03-08", "minute": 85, "client": "codex",
    "title": "Os últimos pixels",
    "summary": "O trem passou da plataforma. Ao mover o marcador de parada, o trem parou sob a luz do poste.",
    "steps": [["01:12", "Reduzi a velocidade do trem para identificar o desvio."], ["01:25", "Testei o novo marcador."]]
  },
  "background": {
    "date": "2026-04-06", "minute": 167, "client": "dsh", "kind": "relay",
    "title": "O último lote de fotos",
    "summary": "Dois assistentes repassaram o índice do álbum. Ainda faltava conferir algumas datas.",
    "steps": [["02:47", "O segundo assistente recebeu o índice."]]
  },
  "peak": {
    "date": "2026-08-15", "total": 2000000,
    "title": "Um sábado com fotos",
    "summary": "Removi fotos duplicadas e usei passagens de trem para conferir o relógio da câmera.",
    "steps": [["10:00", "Mesclei as fotos duplicadas."], ["15:10", "Escolhi uma capa."]],
    "groups": [["Organização de fotos", 1200000], ["Páginas do álbum", 500000]]
  }
}
```

```sh
node cli.mjs --memories .local/story.memories.json --out my-year/with-notes
```

Reutilize as opções `--home` e `--extra` da execução original, se houver. A CLI interrompe a execução se a data, o minuto, o cliente, o tipo de atividade em segundo plano ou o total do pico divergir da nova varredura. As opções `--memories` e `--no-text` são incompatíveis.

- `minute` conta os minutos desde a meia-noite local. Reserve `latest` para mensagens enviadas diretamente pelo usuário e `background` para eventos do tipo `relay` ou `schedule`. Revise as notas antigas que contêm `relayed`, remova esse campo e refaça a classificação. Nenhuma das duas linhas do tempo pode avançar além do respectivo evento. Para eventos anteriores às 05:00, use o prefixo literal de `前晚 22:40` para indicar a noite anterior a partir das 18:00.
- Os títulos aceitam até 24 caracteres e os resumos, até 110. O campo opcional `steps` aceita 1–4 entradas em ordem cronológica estritamente crescente, com até 124 caracteres cada. Um pico com etapas pode incluir até três grupos sem sobreposição em `groups`, com nomes únicos de até 20 caracteres. Primeiro elimine respostas duplicadas e depois identifique as conversas de origem das subtarefas do mesmo dia. Deixe sem atribuição o uso de origem incerta. A validação confere o formato e o total. Confira os fatos nos registros originais.
- As notas ficam nas versões completas do HTML e do JSON. Omita citações, caminhos, nomes, contas e credenciais. Cartões, entradas na classificação e diários de um dia do VBTI não incluem notas.

## Como interpretar os números

1 trilhão equivale a 1.000 B. B, M e K representam bilhão, milhão e mil. A classificação usa números inteiros exatos.

- **Datas** seguem o fuso horário do computador. O relatório cobre 2026. Ontem corresponde ao dia anterior à geração. A atividade das 22:00 às 04:59 conta como uma única noite, atribuída à data em que começou. Os totais de tokens seguem as datas do calendário, inclusive na virada do ano.
- **Modelos** são ordenados pela contagem de tokens. Os nomes determinam as famílias de provedores. A primeira e a última versão seguem as datas registradas. Registros apenas diários não permitem inferir a ordem dentro do dia. Os planos do Codex vêm dos rótulos dos registros. Dias com vários rótulos podem aparecer em mais de um plano. Abra os detalhes do plano para consultar datas e versões. A constelação muda conforme o modelo e alguns modelos compartilham a mesma ilustração. A galeria no canto superior direito reúne 14 famílias, incluindo o retrato clássico da DeepSeek com vestido azul e branco e cauda de baleia à direita. Modelos não reconhecidos também entram na contagem.
- **Texto** é analisado a partir das mensagens identificadas como suas nos sete clientes acima. Os filtros tentam excluir ferramentas, instruções inseridas automaticamente e agentes. Materiais colados e automações sem identificação podem passar pelos filtros. O relatório privado guarda o caractere Han mais frequente e a expressão recorrente formada apenas por caracteres Han, com as respectivas contagens. As expressões têm 2–18 caracteres em mensagens de até 1.000 caracteres e contam uma vez por mensagem. Nomes ou detalhes sensíveis podem sobreviver à filtragem. Use `--no-text` para pular essa etapa.
- **Tarefas** são inferidas a partir da primeira mensagem reconhecível de cada conversa principal do Codex. As categorias descrevem a intenção. O esforço de raciocínio e os modos de colaboração exigem marcadores explícitos no turno principal. Chamadas a ferramentas e subagentes identificados são contados separadamente.
- **Mensagens enviadas tarde da noite** são ordenadas das 05:00 às 04:59 da manhã seguinte. Em caso de empate, prevalece a data mais recente. Só entram mensagens diretas enviadas em 2026 com data e hora registradas. O relatório mostra a data real e conta as datas distintas do calendário com mensagens entre 00:00 e 04:59. Um modelo do Codex só aparece quando as evidências do turno são concordantes. Sem mensagem correspondente ou com `--no-text`, a página é omitida. Os horários de uso nunca substituem os das mensagens.
- **Trabalho em segundo plano** mostra o último repasse ou acionamento agendado identificável. A varredura verifica os marcadores de conversa, origem e automação e exclui das entradas diretas o Codex exec não interativo, as execuções sem interface e os subagentes. Algumas ferramentas identificam instruções recebidas como mensagens do usuário. A varredura associa em memória as instruções enviadas pelo Codex às mensagens recebidas. Usa o cliente, os IDs de sessão disponíveis, a ordem, uma janela de dez minutos e a correspondência dos argumentos para mensagens curtas ou do texto integral normalizado para as mais longas. Cada correspondência é usada uma única vez. IDs de RPC isolados são insuficientes. Repasses curtos, registros ausentes e outros scripts podem dificultar a detecção. Um acionamento indica que o trabalho começou, sem garantir sua conclusão.
- **Dias de pico** somam o uso do mesmo modelo em ferramentas diferentes. As médias consideram apenas dias ativos. Em caso de empate, prevalece o dia ou horário mais antigo. Explore os cinco dias de maior uso ou escolha qualquer data ativa no mapa de calor para consultar a posição, os modelos e as ferramentas. Os gráficos por hora exigem que a soma das horas coincida com o total diário. Para indicar o modelo líder de uma hora, é preciso haver cobertura completa dos modelos naquele intervalo. Os totais diários exatos e os horários ficam no relatório privado e no JSON completo. Os mapas de calor opcionais dos cartões mostram a atividade relativa.

## Valor estimado da API em CNY

Os dois relatórios estimam os custos pela tarifa básica padrão das APIs com o catálogo offline do [AgentRates](https://rates.modelcost-ai.com/) (`agentrates@0.3.0`, `2026-12-28.20`) e os componentes de uso registrados. Gravações em cache usam a tarifa de curta duração. O relatório de custos detalha os valores por mês, dia, modelo, ferramenta e tipo de cobrança. O uso sem dados suficientes ou sem canal de cobrança identificado aparece à parte. Os totais não indicam as condições de cada solicitação, por isso ficam de fora as tarifas de contexto longo, por horário e de processamento acelerado. Não se somam valores informados pelas ferramentas nem assinaturas. Consulte a fatura para ver o valor real.

[taxa central USD/CNY](https://www1.xinhuanet.com/fortune/20261231/84274289c8bb42bdbfc99fe53ad90667/c.html) · 2026-12-31 · 1 USD = 6.6988 CNY

O valor principal cobre apenas o uso com preço conhecido. A calculadora anual começa com a tarifa média desse uso, que você pode editar. A combinação de modelos ou de uso de cache pode ser diferente na parcela sem preço conhecido.

## ModelCost e VBTI

Explore na página inicial uma tarefa fictícia com dados ocultados para ver a diferença entre compartilhar uma tarefa para comparar custos e manter um diário privado. Abrir os exemplos, trocar de categoria e salvar um diário são ações que não enviam nenhum dado.

O [ModelCost Stats](https://github.com/Han-1413141/ModelCost/blob/main/modelcost-stats/i18n/README.pt.md) 0.5.0 usa `task-features/1.3`. Dos 600 campos, 207 podem usar evidências disponíveis no momento da solicitação. A ferramenta autônoma também processa dados de execução, custo e aceitação. Para cada conversa principal do Codex, o Token Year filtra a primeira solicitação identificável de 2026 e envia até 8.192 unidades de código UTF-16 ao Python por um canal local. Guarda apenas as contagens de ocorrências e de casos elegíveis para 12 características booleanas, as contagens de conversas e de truncamentos e os detalhes da versão. As características podem se sobrepor e não comprovam o sucesso da tarefa. O relatório continua funcionando mesmo sem o Python ou em caso de falha na análise. A opção `--no-text` pula essa etapa.

O subconjunto em `src/modelcost_stats/`, sob a [licença MIT](../../public/opencost.LICENSE.txt), é executado localmente. A versão gerada do site exclui o Python e as estatísticas pessoais. Para comparações reais, escolha tarefas com escopo e critérios de aceitação semelhantes e confira as evidências, os custos e as opções de compartilhamento no ModelCost.

As [regras locais do VBTI](https://github.com/Han-1413141/ModelCost/blob/main/docs/vbti.md) usam os sinais disponíveis sobre agentes, turnos, profundidade e ferramentas. Para fazer a avaliação completa, acesse o [VBTI](https://modelcost-ai.com/vbti/test/?lang=pt).

Para enviar feedback privado, selecione um dia e revise o diário antes de exportá-lo. Ele contém a data, o fuso horário e métricas agregadas de atividade do Codex. A inclusão de categorias de tarefas verificadas é opcional e vem desativada por padrão. Ficam de fora conversas, caminhos, contas, IDs de sessão, contagens de tokens e valores monetários. Valide o JSON localmente com `journal-prepare` no [cliente do ModelCost](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.pt.md#contribute). Faça o envio em separado só depois de conferir a prévia e confirmar quais dados serão armazenados. Mantenha os comprovantes e as credenciais em sigilo. Esse processo é independente do ranking.

## Compartilhe um cartão ou participe do ranking

O HTML incorpora scripts e imagens e bloqueia solicitações de dados pela rede. O compartilhamento é opcional.

**Cartões.** Abra as opções de compartilhamento na capa ou na última parada. Escolha o trem ao luar ou um dos 14 companheiros de IA. Quando disponível, o companheiro padrão corresponde ao seu modelo mais usado. Escolher outro personagem não indica que você usou o modelo correspondente. Os cartões mostram o total anual abreviado, os dias ativos e um código QR gerado localmente que leva apenas à página inicial do Token Year. Você pode optar por incluir um modelo ou família identificável, as noites ativas e um mapa de calor de atividade relativa. Confira a prévia e copie a imagem para colá-la no WeChat ou salve um PNG de 1200 × 1600 pixels. Nada é enviado automaticamente. Os retratos têm termos próprios de uso não comercial, descritos abaixo.

**Ranking.** Abra o ranking pela capa do relatório. O relatório envia à nova janela apenas os dados agregados que você pode escolher compartilhar, para sua revisão. Se o navegador bloquear janelas pop-up, selecione `token-year-2026.entry.json` no site. O navegador lê o arquivo localmente. Os dados selecionados só são enviados à API após sua confirmação.

A seleção padrão inclui o total anual exato de tokens, o modelo individual mais usado e sua contagem de tokens, os dias ativos e os minutos registrados nos turnos principais do Codex, quando disponíveis. A contagem de minutos inclui as esperas e contabiliza separadamente os turnos paralelos. Só aparecem nomes públicos de modelos ou famílias identificáveis. Desmarque o modelo e a atividade para compartilhar apenas o total. Suas escolhas são mantidas nas atualizações. Datas, conversas, frases, preços, análises de tarefas, características do ModelCost e contas ficam fora do ranking.

O ranking ordena as participações voluntárias pelo total anual de tokens. Seu apelido público e os totais exatos podem permitir que alguém reconheça você. O provedor de hospedagem processa o tráfego de rede e o aplicativo não armazena endereços IP. Não é possível verificar se há apenas uma inscrição por pessoa nem se os dados correspondem à cobrança real. Use o mesmo navegador para atualizar ou retirar sua inscrição. Ao limpar os dados do site, você pode perder a credencial necessária para gerenciá-la. Consulte o [guia do ranking](../../worker/README.md).

## Desenvolvimento

```sh
npm test
npm run dev
npm run build
```

Abra `http://127.0.0.1:4326/`. No ambiente de desenvolvimento local, o SQL do Worker é executado em memória com SQLite e os dados são reinicializados a cada reinício. O comando `npm run demo` gera um exemplo fictício fixo. O processo de compilação valida o Cloudflare Build Output e empacota o site público e o Worker sem publicá-los.

Para [hospedar o site por conta própria](../../worker/README.md), defina `reportHost` em `public/site.js` apenas com o nome do host e configure o D1 e o namespace de limitação de requisições em `cloudflare.config.ts`. Os nomes padrão são `modelcost-token-year` para o Worker e `modelcost-year-2026` para o D1. Aplique as migrações de `migrations/0001.sql` a `0003.sql` em ordem, pulando as já aplicadas. Compile e publique com `cf deploy --prebuilt`. Se mudar o nome do host, gere novamente os relatórios e os cartões de compartilhamento. Os arquivos HTML e PNG existentes mantêm o destino anterior.

## Créditos e licenças

O código e as paisagens originais geradas por IA estão sob a [licença MIT](../../LICENSE). Os recursos de terceiros mantêm seus próprios termos de uso.

- Os retratos clássicos vêm da [série de IA de ZipZipPipe](https://www.pixiv.net/artworks/148186519) e de sua [continuação](https://www.pixiv.net/artworks/150718881). 上善无形 desenhou a personagem baleia e [甶丶](https://github.com/lmy414/ai-girl-stickers/issues/35) criou o coelho MiMo. Mantenha os créditos e as fontes. O uso é exclusivamente não comercial. Consulte os [termos de uso dos retratos](../../public/portraits.LICENSE.txt) para conhecer as permissões individuais, os arquivos originais com transparência e os detalhes sobre remoção de fundo e conversão. A licença MIT não abrange esta coleção.
- A classificação do VBTI e as ilustrações dos personagens são de autoria dos [colaboradores do OpenCost](https://github.com/Han-1413141/ModelCost/tree/6cbcbd219098df8e6e33e016e0a159a131f15448/shared), sob a [licença MIT](../../public/opencost.LICENSE.txt).
- O [qrcode-generator 2.0.4](https://github.com/kazuhikoarase/qrcode-generator) fornece o arquivo `dist/qrcode.js`, incluído como `public/qrcode.js` sob a [licença MIT](../../public/qrcode.LICENSE.txt).
- [Lobe Icons](https://github.com/lobehub/lobe-icons) sob a [licença MIT](../../public/icons.LICENSE.txt). As marcas pertencem aos respectivos titulares.
