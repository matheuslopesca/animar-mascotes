# Animar um desenho pronto

Ponha o arquivo em `mascotes/NOME/desenho.png`, `.jpg` ou `.svg`. Bom ponto de partida: corpo inteiro, fundo liso, braços afastados do corpo.

## Comece simples: uma peça

`python3 recortar.py NOME` tira o fundo liso e cria a ficha com uma peça só. O desenho já respira, inclina, estica, pula e dança. Rode `node modelo.cjs NOME` e veja. Para um rabisco infantil ou um logo, muitas vezes basta acrescentar boca e olhos (abaixo).

Se o fundo não sair ou o desenho for comido, mude `tolerancia` na ficha (38; maior tira mais).

## Peças com juntas, de PNG ou JPG

1. `python3 recortar.py NOME grade` gera `grade.jpg`, com régua em pixels. Leia dela as coordenadas; y cresce para baixo.
2. Escreva as peças em `mascote.json`:

```json
{ "nome": "Rex", "tipo": "recortado", "borda": "#4a3226",
  "pecas": [
    { "n": "corpo",  "papel": "corpo",  "z": 0, "contorno": [[330,632], ...], "cor": "#e8b070", "traco": [13, "#4a3226"] },
    { "n": "bracoD", "papel": "bracoD", "z": 1, "pivo": [562,692], "contorno": [[566,652], ...] },
    { "n": "cabeca", "papel": "cabeca", "z": 2, "pivo": [450,640], "contorno": [[160,200], ...] } ] }
```

- `papel`: `corpo`, `cabeca`, `bracoE`, `bracoD`, `pernaE`, `pernaD`, `balanca` (rabo, orelha, cabelo) ou nenhum. E e D são os lados da **tela**.
- `pivo`: a junta (ombro, quadril, pescoço). `pai`: nome da peça que a carrega, por exemplo orelha com `"pai": "cabeca"`.
- `z`: quem fica na frente. A peça de cima leva os pontos; na de baixo, o que estava tapado é pintado até o contorno dela, com `cor` (ou a cor vizinha) e linha `traco` `[espessura, cor]`.
- `contorno`: folgado sobre o fundo; **justo** onde a peça passa por baixo ou encosta em outra. Sem `contorno`, a peça leva tudo o que sobrar.
- `amplitude`: quanto o braço sobe (1.3). `forca` 0 trava a peça.
- Mais no arquivo: `dobra` (0 a 1, quanto o desenho entorta), `espessura` e `borda` (papel do 3D), `pe` `[x, y]` (ponto do chão) e `alturaCena` (2.9).

3. `python3 recortar.py NOME conferir` gera `pecas.jpg`. Procure pedaços de uma peça grudados em outra e buracos nas emendas.
4. `node modelo.cjs NOME`. Os erros aparecem em "acenar", "espanto" e "andar".

O exemplo `mascotes/rex` tem sete peças.

## Peças de um SVG

É mais limpo, porque o que está atrás já existe.

1. `node recortar-svg.cjs NOME mapa` numera cada desenho. Para abrir um grupo: `node recortar-svg.cjs NOME mapa 7`.
2. Na ficha, use `"desenhos": "4-5,7/2"` no lugar de `contorno`. As coordenadas de `pivo`, `boca` e `olhos` são em pixels do PNG gerado (lado maior com 1100).
3. `node recortar-svg.cjs NOME`. Se avisar `SEM DONO`, distribua os desenhos que faltam.

## Boca e olhos

```json
"boca":  { "em": [450, 556, 120, 62], "pele": "#f8e3c4", "traco": "#4a3226", "cobre": true },
"olhos": { "em": [[355, 400, 33, 33], [545, 400, 33, 33]], "pele": "#e8b070", "traco": "#4a3226" }
```

- `boca.em`: centro x, y, largura e altura. `pele` pinta por cima da boca original. `cobre: true` redesenha a boca também parada, para o humor aparecer.
- `olhos.em`: centro e raios de cada olho, um pouco maiores que o olho. A pálpebra desce sobre ele ao piscar.
- Num desenho recortado, a emoção vem de pálpebra, boca, braços e corpo; o olhar não muda de lado.

## Quando recriar é melhor

Se o desenho tem formas simples, copie proporções, cores e traço marcante para uma ficha `montado` (`ficha.md`). Mostre original e recriação lado a lado e peça o ok: é uma versão, não o desenho dela.
