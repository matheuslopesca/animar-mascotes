# `videos/NOME/roteiro.json`

| Campo | O que é |
|---|---|
| `modo` | `"2d"` ou `"3d"` |
| `formato` | `vertical` (1080x1920), `retrato` (1080x1350), `quadrado` (1080x1080), `deitado` (1920x1080) ou `[largura, altura]` |
| `maximo` | Avisa se passar destes segundos |
| `marca` | Cores dos textos: `claro`, `escuro`, `destaque` |
| `cenario` | `tipo`: `liso`, `raios`, `jardim`, `cidade`, `quarto`. `cores`: `fundo`, `chao`, `destaque`. `pecas`: recortes próprios (`pontos`, `cor`, `z` de -7 a 1, `reto`), em unidades da cena, chão em y = 0 |
| `elenco` | Personagens, abaixo |
| `falas` | Lista em ordem, abaixo |
| `acoes` | Ações soltas: `{ "quem", "nome", "fala": 2, "t": 0.3, "d": 2 }` (`fala` conta a partir de 1; `t` soma ao começo dela) |
| `fecho` | `titulo` (linhas), `destaque` (números das linhas, de 0), `botao`, `logo` (imagem na pasta do vídeo) |
| `som` | `trilha`: `leve`, `calma`, `animada`, `nenhuma`; ou `musica` (arquivo que a pessoa pode usar). `volume` 1. `pausa` e `calmo` `[[início, fim]]`. `efeitos` `[["nome", t, ganho]]`: pop, brilho, salto, baque, sopro, queda, passos, sino, estalo, triste, treme |

## Elenco

```json
"elenco": { "luma": { "mascote": "luma", "tom": 260 },
            "tico": { "mascote": "tico", "tom": 470, "entrada": "cima", "entra": 1.9, "escala": 0.85 } }
```

- `mascote`: pasta em `mascotes/`. Até três personagens cabem bem; em pé, prefira dois.
- `x`: posição. Sem ele, ficam lado a lado, na ordem do elenco. `escala`: tamanho.
- `entrada`: `esquerda`, `direita`, `cima`, `baixo`; `entra`: instante. `sai`: `{ "t": 9, "para": "direita" }`.
- `voz`: `"bichinho"` (padrão) ou `"muda"`. `tom`: altura da voz de bichinho, em hertz (grave 160, médio 330, agudo 500). `cortes`: ver `vozes.md`.
- `humor`: humor inicial.

## Falas

- `quem` (dispensável com um personagem) e `diz`. O que estiver entre colchetes é marcação de voz e não aparece.
- Texto na tela: `tela` (legenda; `*entre asteriscos*` fica em destaque), `balao` (linhas) ou `titulo` (letreiro, com `destaque` `[linhas]`). Sem nenhum, a legenda é o próprio `diz`.
- `humor`: normal, alegre, rindo, espanto, desconfiado, convencido, bravo, triste, medo, sono, intimo (aproxima a câmera). Vale até a próxima fala da personagem.
- `acao` (uma ou lista): acenar, pular, dancar, girar, rir, tremer, concordar, negar, pensar, apontar, dormir, cair, andar.
- `reacao`: humor dos outros durante a fala, `{ "luma": "espanto" }`.
- `vai`: caminha até este x. `antes`: pausa em segundos (0.25). `t`: instante fixo.
- `camera`: `aberto`, `perto`, `intimo`, `titulo` ou `[altura visível, x, y]`.
- `fecho: true` nas falas do final. A primeira delas abre o fecho.

## `extra.js`: o que só este vídeo tem

Todas as funções são opcionais. `t` em segundos.

```js
import { mola, suave } from '../../src/nucleo.js';
// muda a pose de alguém: x, y, rot, vira, bracoE, bracoD, olharX, olharY, abre, boca...
export function pose(t, quem, p) { if (quem === 'pipo' && t > 3) p.bracoD = 1; return p; }
export const camera = t => t > 5 && t < 6 ? [4, 0, 2] : null;
// 2D: c já em unidades da cena, y para cima. fundo fica atrás dos mascotes; frente, na frente
export function frente(c, t) { c.fillStyle = '#e63946'; c.beginPath(); c.arc(1.6, .4 + Math.abs(Math.sin(t * 4)), .3, 0, 7); c.fill(); }
// 3D: cria uma vez, move a cada quadro
let bola;
export function monta3d({ T, cena, vinil, malha }) { bola = malha(new T.SphereGeometry(.3, 32, 24), vinil('#e63946')); cena.add(bola); }
export function anima3d(t) { bola.position.set(1.6, .3 + Math.abs(Math.sin(t * 4)), .8); }
// por cima de tudo, em pixels do vídeo: contador, relógio, carimbo
export function porCima(c, t) {}
```

Sons próprios: `videos/NOME/efeitos.py`, que enxerga as funções de `som.py` (`poe`, `sino`, `marimba`, `ruido`...).
