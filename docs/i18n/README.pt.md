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

### Ranking

`my-year/token-year-2026.entry.json` · Apenas os totais anuais, por modelo e de atividade que podem entrar na classificação opcional

### Prompt para um assistente de IA

```text
Siga o guia em https://github.com/Han-1413141/token-year para gerar minha retrospectiva de 2026 do Token Year neste computador.
Verifique as dependências, examine offline as sessões locais compatíveis e abra o arquivo token-year-2026.html.
Resuma o total de tokens, meu dia mais ativo, o modelo mais usado e as lacunas nos dados.
Gere token-year-2026.html e cost-year-2026.html em uma única varredura. Forneça links locais clicáveis para os dois relatórios.
Eu decido se quero participar do ranking.
```

</details>

## Gere seu relatório

**Copiar convite** · [Abrir no computador](https://year.modelcost-ai.com/?lang=pt#generate)

Você pode ver um exemplo primeiro. Envie este link para você e abra-o no computador onde o histórico está salvo.

No computador que contém seu histórico de sessões, baixe ou clone o [Token Year](https://github.com/Han-1413141/token-year). Abra o diretório do projeto em um terminal. Use o Node.js 24 e o npm. A análise opcional das primeiras solicitações usa o Python 3.11+ com a biblioteca padrão. A instalação das dependências exige acesso à internet. A geração do relatório lê os registros locais onde estão, funciona offline e dispensa login.

```sh
npm ci
npm start
```

Abra `my-year/token-year-2026.html` no Chrome ou no Edge. Use as teclas de seta ou as paradas na parte inferior para mudar de capítulo. Clique em uma contagem de tokens para ver o número exato. Coloque o foco no mapa de calor e use as setas para mudar de data. Clique em um dia com atividade ou pressione Enter para ver os detalhes. Depois, passe o ponteiro sobre o gráfico ou use as setas para a esquerda e para a direita para explorar cada hora.

| Arquivo em `my-year/` | Conteúdo |
| --- | --- |
| `token-year-2026.html` | Relatório de uso · Relatório interativo autônomo · Opcional (`--outcomes`) · Gasto total · Custo por tarefa aprovada |
| `cost-year-2026.html` | Estimativa de custo anual · AgentRates · Opcional (`--outcomes`) · Gasto total · Custo por tarefa aprovada |
| `token-year-2026.json` | Estatísticas completas e notas privadas |
| `token-year-2026.entry.json` | Apenas os totais anuais, por modelo e de atividade que podem entrar na classificação opcional |
| `modelcost-summary.json` | 789 campos em 31 seções · Resumos de tarefas sem dados de identificação · Python 3.11+ |
| `modelcost-summary.local.jsonl` | Todos os resumos e suas subtarefas · Apenas para uso local, não envie |

**Histórico de uso dos modelos** · Relatório anual de Tokens + Relatório anual de custos

Modelos　/　Primeiro uso　/　Último uso　/　Dias com registros　/　Tokens usados　/　Custo estimado

Os dias em que o modelo foi usado aparecem em destaque. Os horários seguem o fuso horário local do momento em que o relatório foi gerado.

Escolha um novo diretório de saída a cada execução. A CLI protege os relatórios existentes contra gravação por cima.

```sh
node cli.mjs --out ./my-year/second --no-text
node cli.mjs --home /path/to/profile --out ./my-year/another
```

Por padrão, a varredura usa sua pasta pessoal e respeita `CODEX_HOME` para o Codex. Use `--home` para selecionar um perfil existente. Use `--no-text` para pular a análise das mensagens, incluindo contagens de caracteres, expressões, categorias das primeiras solicitações e métricas relacionadas do diário. A contagem de tokens ainda exige a leitura dos eventos das sessões.

### Compartilhe estatísticas de tarefas de IA

[600 campos básicos + 189 campos adicionais.](../../docs/research-fields.csv)

Por padrão, o relatório anual gera um resumo de 789 campos no seu dispositivo. Não é preciso executar outro comando. Cada sessão principal válida nos registros locais do Codex e do Claude Code conta uma única vez. A criação de `modelcost-summary.json` requer Python 3.11 ou superior e pelo menos 10 sessões válidas. Usar `--no-text` ou `--extra-only` pula essa etapa.

Em qualquer um dos dois relatórios, clique em “[Prévia dos 789 campos](https://year.modelcost-ai.com/research/?lang=pt)”. Se a prévia estiver vazia, selecione `modelcost-summary.json` na pasta do relatório. Expanda “Pedir a um agente que audite o envio” para copiar as instruções de auditoria. Confira o JSON.

- **O que é enviado** · Tipo de entrada, categoria da tarefa, complexidade estimada no início e família do modelo, além de contagens por faixa de chamadas de ferramentas, novas tentativas, consumo, custo, aceitação e outras métricas. As estatísticas também incluem contagens por faixa dos códigos públicos de versão dos modelos que puderam ser identificados. As estatísticas incluem contagens por faixa dos subtipos de tarefas, das estruturas de código e dos nomes de APIs públicas reconhecidos. Os nomes de funções e variáveis definidas no próprio projeto não são enviados. **Os resumos de tarefas sem dados de identificação que você mantiver na prévia também serão enviados.**
- **O que fica no dispositivo** · Conversas, código, caminhos de arquivos, chaves de API, contas, identificadores de sessão, datas e horários exatos, faturas detalhadas, registros individuais de tarefas e o relatório anual completo. Não cole conversas, código, chaves secretas, caminhos de arquivos, links ou dados de contas. A verificação automática pode deixar passar informações confidenciais.

Cada grupo contém pelo menos 10 registros. Os valores são agrupados em faixas. As contagens por grupo e por faixa são arredondadas para baixo em múltiplos de 5. Contagens inferiores a 5 ficam ocultas. `[]` indica dados ausentes ou abaixo do limite mínimo.

Na v2, o campo opcional `group.links` mantém as 789 colunas e acrescenta contagens para 16 pares predefinidos de indicadores de custo, processo e resultado. O dispositivo só conta as combinações com os dois valores registrados na mesma tarefa. Em cada grupo, mantém as que têm pelo menos 5 casos e arredonda as contagens para baixo, em múltiplos de 5. Não envia cobranças individuais nem IDs de tarefas, e as contagens não correspondem a resumos específicos. Os arquivos anteriores continuam válidos.

**Resumos de tarefas sem dados de identificação** · O token-year cria rascunhos no seu dispositivo com frases predefinidas em chinês, sem copiar trechos do texto original. Cada tarefa ou sessão principal incluída tem um resumo próprio, mesmo quando os textos são iguais. Os resumos ficam vinculados apenas aos grupos estatísticos, sem ligação com contas de usuário, IDs de tarefas ou dados de cada tarefa. Você pode reescrevê-los no seu idioma.

Os rascunhos descrevem o objetivo específico, os pedidos posteriores e as mudanças importantes. Distinguem o resultado da última operação da entrega e da validação independente. Não reproduzem comandos, caminhos, identificadores nem trechos de relatórios ou logs.

As partes identificáveis do trabalho recebem resumos separados que você pode remover (`units`, de 1 a 64 itens com 4 a 300 caracteres cada). Chamadas de ferramentas não criam tarefas. O custo e a aceitação geral contam uma única vez na tarefa principal.

Descreva o objetivo, as restrições, as etapas e os resultados da verificação. Informe a ordem de uso das ferramentas, o que falhou, como foi corrigido, se o resultado foi aceito e o que aconteceu depois. Revise cada resumo e remova os nomes de pessoas, clientes e projetos internos, além de qualquer detalhe que permita identificá-los.

**Adicionar resultado** · Verificação de aceitação / Uso do resultado · Suas escolhas são incluídas em chinês neste resumo como relato pessoal. Elas não alteram as estatísticas de custos nem as verificações independentes de aceitação.

Cada resumo deve ter de 12 a 900 caracteres em uma única linha de texto simples. A quantidade de resumos mantidos fica visível e pode exceder em até 4 o número arredondado de tarefas por grupo. As estatísticas agrupadas podem ocupar até 256 KiB. O servidor valida cada novo envio e o salva usando a compressão gzip. [v2 `briefs` · JSON (UTF-8) ≤ 8 MiB](../research.md#data-sources-and-limits)

`modelcost-summary.local.jsonl` guarda todos os resumos no dispositivo. Não envie esse arquivo. Com menos de 10 registros, não se prepara nenhum envio. Acima de 8 MiB, só as estatísticas são incluídas.

Na prévia, você pode editar, remover ou acrescentar resumos. Depois de revisar cada um, confirme uma única vez para enviar as estatísticas agrupadas e os textos que manteve ao ModelCost para pesquisa não pública.

☐ Revisei todos os resumos que serão enviados e confirmo que não contêm informações confidenciais. → **Confirmar e enviar**

**Remover todos os resumos** · Você também pode enviar só as estatísticas agrupadas. Se remover todos os resumos, nenhum texto será enviado.

O envio dos seus dados é voluntário. Eles não serão publicados e sua posição no ranking anual não muda. Este navegador salva no dispositivo a impressão digital do JSON enviado e uma chave aleatória. Se você tentar enviar o mesmo conteúdo de novo, a chave será reutilizada. Mantenha os dados do site neste navegador para consultar o comprovante do seu último envio confirmado.

### Copie este prompt para um assistente de IA

> Privacidade em primeiro lugar: gere os relatórios localmente. Pode baixar código público e dependências. Verifique antes o que o programa envia. Não envie conversas, registros, chaves, uso, custos ou relatórios nem os cole no chat. Pule envios opcionais e continue localmente. Se o envio for inevitável ou o conteúdo incerto, não execute essa etapa e explique o motivo. Se já houve envio, pare imediatamente e informe só os tipos de dados e destinos conhecidos.
>
> Use https://github.com/Han-1413141/token-year para gerar meus relatórios anuais de tokens e custos de 2026. Siga o README para configurar o Node.js 24 e, se quiser, o Python 3.11+. Execute node cli.mjs, reúna as sessões e os históricos arquivados de todas as ferramentas de IA disponíveis e elimine as duplicatas. Salve os dois relatórios em HTML, as estatísticas em JSON e o arquivo token-year-2026.entry.json. Resuma meu consumo total, como meu uso dos modelos mudou ao longo do ano e quais planos aparecem nos registros. Mostre as tarefas e o modelo que mais usei no dia de maior atividade, além do pico de ontem. Identifique a data e a hora da mensagem que eu mesmo enviei mais tarde no dia e conte o que eu estava fazendo naquele momento. Liste separadamente as transferências entre assistentes e as tarefas agendadas. Com base no contexto, use --memories e uma nova pasta para adicionar notas breves sobre as tarefas. Analise também minhas expressões mais frequentes, como costumo fazer a primeira pergunta, a intensidade do raciocínio e meu VBTI. Estime os custos em yuans chineses com base nos preços públicos da AgentRates. Abra os dois relatórios e me passe os links locais para token-year-2026.html e cost-year-2026.html. Eu decido se quero entrar no ranking.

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
  "subscriptionPlan": "Pro",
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
- As notas ficam nas versões completas do HTML e do JSON. Cartões, entradas na classificação e diários de um dia do VBTI não incluem notas.

## Como interpretar os números

1 trilhão equivale a 1.000 B. B, M e K representam bilhão, milhão e mil. A classificação usa números inteiros exatos.

- **Datas** seguem o fuso horário do computador. O relatório cobre 2026. Ontem corresponde ao dia anterior à geração. A atividade das 22:00 às 04:59 conta como uma única noite, atribuída à data em que começou. Os totais de tokens seguem as datas do calendário, inclusive na virada do ano.
- **Modelos** são ordenados pela contagem de tokens. Os nomes determinam as famílias de provedores. A primeira e a última versão seguem as datas registradas. Registros apenas diários não permitem inferir a ordem dentro do dia. Os planos são contabilizados separadamente por ferramenta com base nos rótulos dos registros. Dias com vários rótulos podem aparecer em mais de um plano. Abra os detalhes do plano para consultar datas e versões. A constelação muda conforme o modelo e alguns modelos compartilham a mesma ilustração. A galeria no canto superior direito reúne 14 famílias, incluindo o retrato clássico da DeepSeek com vestido azul e branco e cauda de baleia à direita. Modelos não reconhecidos também entram na contagem.
- **Texto** é analisado a partir das mensagens identificadas como suas nos sete clientes acima. Os filtros tentam excluir ferramentas, instruções inseridas automaticamente e agentes. Materiais colados e automações sem identificação podem passar pelos filtros. O relatório privado guarda o caractere Han mais frequente e a expressão recorrente formada apenas por caracteres Han, com as respectivas contagens. As expressões têm 2–18 caracteres em mensagens de até 1.000 caracteres e contam uma vez por mensagem. Use `--no-text` para pular essa etapa.
- **Tarefas** são inferidas a partir da primeira mensagem reconhecível de cada conversa principal do Codex. As categorias descrevem a intenção. O esforço de raciocínio e os modos de colaboração exigem marcadores explícitos no turno principal. Chamadas a ferramentas e subagentes identificados são contados separadamente.
- **Mensagens enviadas tarde da noite** são ordenadas das 05:00 às 04:59 da manhã seguinte. Em caso de empate, prevalece a data mais recente. Só entram mensagens diretas enviadas em 2026 com data e hora registradas. O relatório mostra a data real e conta as datas distintas do calendário com mensagens entre 00:00 e 04:59. Um modelo do Codex só aparece quando as evidências do turno são concordantes. Sem mensagem correspondente ou com `--no-text`, a página é omitida. Os horários de uso nunca substituem os das mensagens.
- **Trabalho em segundo plano** mostra o último repasse ou acionamento agendado identificável. A varredura verifica os marcadores de conversa, origem e automação e exclui das entradas diretas o Codex exec não interativo, as execuções sem interface e os subagentes. Algumas ferramentas identificam instruções recebidas como mensagens do usuário. A varredura associa em memória as instruções enviadas pelo Codex às mensagens recebidas. Usa o cliente, os IDs de sessão disponíveis, a ordem, uma janela de dez minutos e a correspondência dos argumentos para mensagens curtas ou do texto integral normalizado para as mais longas. Cada correspondência é usada uma única vez. IDs de RPC isolados são insuficientes. Repasses curtos, registros ausentes e outros scripts podem dificultar a detecção. Um acionamento indica que o trabalho começou, sem garantir sua conclusão.
- **Dias de pico** somam o uso do mesmo modelo em ferramentas diferentes. As médias consideram apenas dias ativos. Em caso de empate, prevalece o dia ou horário mais antigo. Explore os cinco dias de maior uso ou escolha qualquer data ativa no mapa de calor para consultar a posição, os modelos e as ferramentas. Os gráficos por hora exigem que a soma das horas coincida com o total diário. Para indicar o modelo líder de uma hora, é preciso haver cobertura completa dos modelos naquele intervalo. Os totais diários exatos e os horários ficam no relatório privado e no JSON completo. Os mapas de calor opcionais dos cartões mostram a atividade relativa.

## Valor estimado da API em CNY

Os dois relatórios estimam os custos pela tarifa básica padrão das APIs com o catálogo offline do [AgentRates](https://rates.modelcost-ai.com/) (`agentrates@0.3.0`, `2026-12-28.20`) e os componentes de uso registrados. Gravações em cache usam a tarifa de curta duração. O relatório de custos detalha os valores por mês, dia, modelo, ferramenta e tipo de cobrança. Todo o uso registrado entra no total anual. O custo total inclui apenas o uso com dados suficientes para calcular o preço. Os totais não indicam as condições de cada solicitação, por isso ficam de fora as tarifas de contexto longo, por horário e de processamento acelerado. Não se somam valores informados pelas ferramentas nem assinaturas. Consulte a fatura para ver o valor real.

[taxa central USD/CNY](https://www1.xinhuanet.com/fortune/20261231/84274289c8bb42bdbfc99fe53ad90667/c.html) · 2026-12-31 · 1 USD = 6.6988 CNY

O valor principal cobre apenas o uso com preço conhecido. A calculadora anual começa com a tarifa média desse uso, que você pode editar. A combinação de modelos ou de uso de cache pode ser diferente na parcela sem preço conhecido.

## Custo-benefício e hábitos

### Preços de tabela para o mesmo uso · Somente neste dispositivo

Compare os preços de tabela em CNY por milhão de tokens com base na distribuição do seu uso com preço conhecido entre entrada, leitura e gravação em cache e saída. Para gravação em cache, vale a tarifa padrão de curta duração de cada fornecedor. O preço não indica a qualidade das respostas.

**Meus hábitos de uso** · Dias de atividade · Modelos usados · Parcela do uso do modelo principal · Parcela do uso no dia de maior atividade

**Experimente na próxima vez** · Coloque os textos longos que você reutiliza no início do pedido e os requisitos que mudam no fim. Compare a taxa de acerto do cache na próxima vez. Escolha algumas tarefas do mesmo tipo e passe cada uma a dois modelos. Use os mesmos critérios de aprovação e anote as novas tentativas e o custo total.

### [Categorias e complexidade das tarefas](https://year.modelcost-ai.com/?lang=pt#tasks)

Cada conversa principal do Codex é classificada pela primeira solicitação que você fez nela durante o ano. A complexidade é estimada antes da execução com base na categoria da tarefa, na profundidade da análise, nas etapas, nas verificações necessárias, na extensão e no código envolvido. As regras têm melhor cobertura para chinês e inglês.

**Categoria da tarefa** · Programação · Redação · Pesquisa · Dados · Matemática · Tradução · Planejamento · Criação · Suporte · Operações · Consulta de informações · Outras

**Complexidade da solicitação inicial** · Baixa · Média · Alta · Sem classificação

O uso e os preços de tabela agrupados por conversa incluem apenas os registros que podem ser vinculados a uma conversa principal. O assunto pode mudar ao longo da conversa. Conversas com vários modelos podem aparecer em mais de uma linha. As mensagens de acompanhamento e os pedidos para refazer o trabalho dão pistas sobre suas necessidades.

**[Execução de tarefas](https://year.modelcost-ai.com/?lang=pt#execution)** · Duração mediana por turno · Chamadas de ferramentas · Erros informados pelas ferramentas · Turnos de subagentes · Mudanças para este modelo

Os dados vêm dos eventos de execução registrados pelo Codex. A duração pode incluir tempo de espera. O fim de um turno não garante que o resultado foi aprovado. Campos em branco indicam dados insuficientes. Só entram na contagem as mensagens que você enviou após a primeira nas conversas principais do Codex. Uma mensagem pode ter várias intenções. Pedir uma verificação ou dar uma confirmação não comprova que o resultado foi aprovado.

### [Comparação de tarefas semelhantes](https://year.modelcost-ai.com/?lang=pt#business)

Modelo · Harness · Plano de assinatura

Cada comparação altera apenas uma condição. As opções vão do menor ao maior custo por tarefa aprovada. O custo inclui falhas, desistências e novas tentativas. Só conta como aprovação de primeira se a tarefa for aprovada na primeira tentativa. A comparação considera apenas resultados registrados no mesmo grupo. Mudar de opção não garante o mesmo resultado.

- [Importar registros de aprovação do ModelCost](../delivery-boards.md) · `--delivery-boards`
- [Conferir o uso e os custos por semana e por mês](../period-report.md) · `scripts/period-report.mjs`
- [ModelCost Stats · 600 (207 + 393)](../feature-report.md) · `scripts/feature-report.py`
- [OpenCost Stats 0.5.0 · pool-v1](../pool-report.md) · `scripts/pool-report.py`

Gere relatórios semanais e mensais e previsões de uso com base no relatório de uso e custos salvo no seu dispositivo. Nenhum arquivo será enviado.

### [Ranking da comunidade com base em tarefas reais](https://year.modelcost-ai.com/?lang=pt#community)

Cada opção deve ter pelo menos 20 tarefas de no mínimo 5 fontes, todas do mesmo mês, do mesmo tipo e com os mesmos critérios de aceitação. Nenhuma fonte pode responder por mais de 35% das tarefas. Só são exibidos dados agregados e verificados da comunidade. Aqui aparecem apenas dados agregados públicos. Para ver sua posição em relação às outras pessoas, selecione “Comparar com outras pessoas”.

**Comparar com outras pessoas** · Quando pelo menos 20 solicitações iniciais forem classificadas, você poderá optar por enviar apenas 3 dados agregados, que são o número de categorias, o percentual de solicitações de alta complexidade e o tamanho da amostra. Os nomes das categorias, as tarefas específicas e as conversas não são enviados. Só entram na comparação as solicitações iniciais cuja categoria e complexidade foram identificadas.

### Custo por tarefa aprovada · Opcional

[Importar registros de aprovação do ModelCost](../modelcost-outcomes.md) · `--outcomes`

Compare apenas resultados do mesmo grupo. O gasto total inclui falhas e novas tentativas e é dividido pelo número de tarefas aprovadas. Interprete os resultados com cautela quando houver menos de 10 tarefas.

```sh
node cli.mjs --out my-year/with-outcomes --outcomes ../ModelCost/.local/outcomes.json
```

### Como você descreve as tarefas

O resumo local reúne até 168 campos, incluindo os 12 básicos. O perfil dos primeiros pedidos mostra até 10 dimensões, conforme os dados disponíveis. A análise usa seu primeiro pedido em cada sessão principal do Codex. As categorias podem se sobrepor. Os percentuais incluem apenas registros com evidências suficientes.

Fornece materiais ou exemplos · Define etapas ou uma ordem · Explicita os critérios de aprovação · Delimita o que pode mudar · Exige confirmação prévia ou restringe ações · Especifica o formato de entrega · Pede a verificação das fontes · Compara alternativas ou pondera vantagens e desvantagens · Pede várias rodadas de revisão · Permite decisões autônomas

[Indicadores agregados localmente](../../src/request-stats.py) · Exportar indicadores locais · `modelcost-local-2026.json`

### [Comparação anual de 2026](../../worker/peers.md) · Comparação anônima

A participação na comparação anual do ModelCost é voluntária e independente da classificação anual pública. Só serão enviados os números agregados que você selecionar abaixo. Conversas, arquivos, contas, custos exatos e datas ficam de fora.

- Obrigatório · Dias de atividade · Modelos usados · Parcela do uso do modelo principal · Parcela do uso no dia de maior atividade
- Opcional · Taxa de acerto do cache de entrada · Seu preço médio + Parcela de tokens de saída + Parcela do uso com preço conhecido (≥ 90%) · Explicita os critérios de aprovação (%) + Pedidos iniciais analisados (≥ 10)

**Comparar com outras pessoas → Prévia dos dados de comparação → Confirmar envio e comparar**

Cada indicador exige pelo menos 10 outros registros. O preço médio só é comparado entre registros com preço conhecido para pelo menos 90% do uso e com percentual de saída na mesma faixa. Cada percentual indica a parcela dos demais registros com valor inferior ao seu, arredondada para o múltiplo de 10 pontos percentuais mais próximo. A amostra voluntária não representa todos os usuários. Valores maiores ou menores não indicam melhor ou pior desempenho.

Participe para ver sua posição no grupo. Você pode atualizar ou retirar seus dados neste navegador. Se apagar os dados do site, perderá as credenciais para gerenciá-los.

Salvar arquivo de comparação · `modelcost-compare-2026.json` · [Gerenciar meu registro de comparação](https://year.modelcost-ai.com/?lang=pt#peers)

## ModelCost e VBTI

Explore na página inicial uma tarefa fictícia com dados ocultados para ver a diferença entre compartilhar uma tarefa para comparar custos e manter um diário privado. Abrir os exemplos, trocar de categoria e salvar um diário são ações que não enviam nenhum dado.

O [ModelCost Stats](https://github.com/Han-1413141/ModelCost/blob/main/modelcost-stats/i18n/README.pt.md) 0.5.0 usa `task-features/1.3`. Dos 600 campos, 207 podem usar evidências disponíveis no momento da solicitação. A ferramenta autônoma também processa dados de execução, custo e aceitação. Para cada conversa principal do Codex, o Token Year filtra a primeira solicitação identificável de 2026 e envia até 8.192 unidades de código UTF-16 ao Python por um canal local. Guarda as contagens de ocorrências e de casos elegíveis para 12 características booleanas, as contagens de conversas e de truncamentos e os detalhes da versão. As características podem se sobrepor e não comprovam o sucesso da tarefa. O relatório continua funcionando mesmo sem o Python ou em caso de falha na análise. A opção `--no-text` pula essa etapa.

O subconjunto em `src/modelcost_stats/`, sob a [licença MIT](../../public/opencost.LICENSE.txt), é executado localmente. A versão gerada do site exclui o Python e as estatísticas pessoais. Para comparações reais, escolha tarefas com escopo e critérios de aceitação semelhantes e confira as evidências, os custos e as opções de compartilhamento no ModelCost.

As [regras locais do VBTI](https://github.com/Han-1413141/ModelCost/blob/main/docs/vbti.md) usam os sinais disponíveis sobre agentes, turnos, profundidade e ferramentas. Para fazer a avaliação completa, acesse o [VBTI](https://modelcost-ai.com/vbti/test/?lang=pt).

Para enviar feedback privado, selecione um dia e revise o diário antes de exportá-lo. Ele contém a data, o fuso horário e métricas agregadas de atividade do Codex. A inclusão de categorias de tarefas verificadas é opcional e vem desativada por padrão. Ficam de fora conversas, caminhos, contas, IDs de sessão, contagens de tokens e valores monetários. Valide o JSON localmente com `journal-prepare` no [cliente do ModelCost](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.pt.md#contribute). Faça o envio em separado só depois de conferir a prévia e confirmar quais dados serão armazenados. Esse processo é independente do ranking.

## Compartilhe um cartão ou participe do ranking

O HTML incorpora scripts e imagens e bloqueia solicitações de dados pela rede. O compartilhamento é opcional.

**Cartões.** Abra as opções de compartilhamento na capa ou na última parada. Escolha o trem ao luar ou um dos 14 companheiros de IA. Quando disponível, o companheiro padrão corresponde ao seu modelo mais usado. Escolher outro personagem não indica que você usou o modelo correspondente. Os cartões mostram o total anual abreviado, os dias ativos e um código QR gerado localmente que leva apenas à página inicial do Token Year. Você pode optar por incluir um modelo ou família identificável, as noites ativas e um mapa de calor de atividade relativa. Confira a prévia e copie a imagem para colá-la no WeChat ou salve um PNG de 1200 × 1600 pixels. Nada é enviado automaticamente. Os retratos têm termos próprios de uso não comercial, descritos abaixo.

**Ranking.** Abra o ranking pela capa do relatório. O relatório envia à nova janela apenas os dados agregados que você pode escolher compartilhar, para sua revisão. Se o navegador bloquear janelas pop-up, selecione `token-year-2026.entry.json` no site. O navegador lê o arquivo localmente. Os dados selecionados só são enviados à API após sua confirmação.

A seleção padrão inclui o total anual exato de tokens, o modelo individual mais usado e sua contagem de tokens, os dias ativos e os minutos registrados nos turnos principais do Codex, quando disponíveis. A contagem de minutos inclui as esperas e contabiliza separadamente os turnos paralelos. Só aparecem nomes públicos de modelos ou famílias identificáveis. Desmarque o modelo e a atividade para compartilhar apenas o total. Suas escolhas são mantidas nas atualizações. Datas, conversas, frases, preços, análises de tarefas, características do ModelCost ficam fora do ranking.

O ranking ordena as participações voluntárias pelo total anual de tokens. Por padrão, o ranking mostra seu apelido e o total anual exato. O provedor de hospedagem processa o tráfego de rede e o aplicativo não armazena endereços IP. Não é possível verificar se há apenas uma inscrição por pessoa nem se os dados correspondem à cobrança real. Use o mesmo navegador para atualizar ou retirar sua inscrição. Ao limpar os dados do site, você pode perder a credencial necessária para gerenciá-la. Consulte o [guia do ranking](../../worker/README.md).

### [Mostrar GitHub na classificação](../../worker/identity.md) · Opcional

Por padrão, sua participação é anônima. Após a confirmação, qualquer pessoa poderá ver seu nome de usuário do GitHub e seus dados na classificação. Você pode ocultá-los a qualquer momento.

Mostrar GitHub na classificação → Entrar no ModelCost → Verificar novamente após entrar → Confirmar a publicação do meu nome de usuário do GitHub

**Ocultar GitHub** · Ocultar o nome de usuário mantém sua participação. Depois de atualizar os dados, confirme o nome de novo para exibi-lo.

## Desenvolvimento

```sh
npm test
npm run dev
npm run build
```

Abra `http://127.0.0.1:4326/`. No ambiente de desenvolvimento local, o SQL do Worker é executado em memória com SQLite e os dados são reinicializados a cada reinício. O comando `npm run demo` gera um exemplo fictício fixo. O processo de compilação valida o Cloudflare Build Output e empacota o site público e o Worker sem publicá-los.

Para [hospedar o site por conta própria](../../worker/README.md), defina `reportHost` em `public/site.js` apenas com o nome do host e configure o D1 e o namespace de limitação de requisições em `cloudflare.config.ts`. Os nomes padrão são `modelcost-token-year` para o Worker e `modelcost-year-2026` para o D1. Aplique as migrações de `migrations/0001.sql` a `0009.sql` em ordem, pulando as já aplicadas. Compile e publique com `cf deploy --prebuilt`. Se mudar o nome do host, gere novamente os relatórios e os cartões de compartilhamento. Os arquivos HTML e PNG existentes mantêm o destino anterior.

## Créditos e licenças

O código e as paisagens originais geradas por IA estão sob a [licença MIT](../../LICENSE). Os recursos de terceiros mantêm seus próprios termos de uso.

- Os retratos clássicos vêm da [série de IA de ZipZipPipe](https://www.pixiv.net/artworks/148186519) e de sua [continuação](https://www.pixiv.net/artworks/150718881). 上善无形 desenhou a personagem baleia e [甶丶](https://github.com/lmy414/ai-girl-stickers/issues/35) criou o coelho MiMo. Mantenha os créditos e as fontes. O uso é exclusivamente não comercial. Consulte os [termos de uso dos retratos](../../public/portraits.LICENSE.txt) para conhecer as permissões individuais, os arquivos originais com transparência e os detalhes sobre remoção de fundo e conversão. A licença MIT não abrange esta coleção.
- A classificação do VBTI e as ilustrações dos personagens são de autoria dos [colaboradores do OpenCost](https://github.com/Han-1413141/ModelCost/tree/6cbcbd219098df8e6e33e016e0a159a131f15448/shared), sob a [licença MIT](../../public/opencost.LICENSE.txt).
- O [qrcode-generator 2.0.4](https://github.com/kazuhikoarase/qrcode-generator) fornece o arquivo `dist/qrcode.js`, incluído como `public/qrcode.js` sob a [licença MIT](../../public/qrcode.LICENSE.txt).
- [Lobe Icons](https://github.com/lobehub/lobe-icons) sob a [licença MIT](../../public/icons.LICENSE.txt). As marcas pertencem aos respectivos titulares.
