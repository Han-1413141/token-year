# Token Year · Português

<details>
<summary>🌐 Idiomas (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · **Português** · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[Site](https://year.modelcost-ai.com/?lang=pt) · [Código-fonte](https://github.com/Han-1413141/token-year) · [Guia completo · en](../../README.md) · [Licença · MIT](../../LICENSE)

O Token Year transforma o histórico local das suas sessões de IA em uma retrospectiva interativa de 2026.

Descubra seu dia mais ativo, explore o uso por hora e veja quais modelos você mais usou.

## Início rápido

Use o computador onde suas sessões estão salvas. Instale o Git, o Node.js 24 e o npm. A análise opcional dos pedidos iniciais exige Python 3.11 ou superior.

É preciso ter acesso à internet para instalar as dependências. Depois, você pode gerar o relatório offline, sem entrar em uma conta.

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

Abra `my-year/token-year-2026.html` no Chrome ou no Edge. Selecione um dia no mapa de calor para explorar o uso hora a hora.

Para executar de novo, escolha outra pasta de saída. Este exemplo pula a análise das mensagens, mas lê os eventos das sessões para contar os tokens.

```sh
node cli.mjs --out ./my-year/second --no-text
```

## O que entra na contagem

Os totais incluem o uso registrado de tokens de entrada, saída e cache, inclusive em segundo plano. Arquivos excluídos e sessões salvas apenas na nuvem podem deixar lacunas.

O custo estimado da API pode diferir do valor da sua fatura.

## Privacidade

Mantenha o HTML e o JSON completo em sigilo. Se decidir participar do ranking, revise e envie apenas `my-year/token-year-2026.entry.json`.

## Prompt para um assistente de IA local

Use um assistente que mantenha o conteúdo dos arquivos e a saída do terminal no seu computador. Caso contrário, execute os comandos por conta própria.

```text
Siga o guia em https://github.com/Han-1413141/token-year para gerar minha retrospectiva de 2026 do Token Year neste computador.
Verifique as dependências, examine offline as sessões locais compatíveis e abra o HTML.
Resuma o total de tokens, meu dia mais ativo, o modelo mais usado e as lacunas nos dados.
Não envie meus dados a nenhum destino nem me inscreva no ranking.
```

## Projeto relacionado

[ModelCost](https://modelcost-ai.com/?lang=pt) · [Código-fonte](https://github.com/Han-1413141/ModelCost)
