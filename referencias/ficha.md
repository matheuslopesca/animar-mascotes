# Ficha do mascote (`mascotes/NOME/mascote.json`)

Unidades: o corpo tem raio perto de 1, o centro é `(0, 0)` e o eixo y aponta para cima. Tudo é opcional; o que faltar usa o padrão.

| Campo | O que é |
|---|---|
| `nome`, `frase`, `jeito` | Identidade. `frase` aparece nas folhas |
| `tipo` | `"montado"` |
| `cores` | `corpo`, `detalhe`, `traco`; e, se quiser: `barriga`, `bochecha`, `iris`, `olho`, `membro`, `pe`, `claro`, `escuro`, `boca`, `lingua`, `nariz`. As que faltarem são derivadas |
| `traco` | Espessura do contorno. Padrão 0.045; 0 tira |
| `corpo.forma` | `bola`, `ovo`, `pera`, `gota`, `quadrado`, `feijao`, `estrela`, `nuvem`, `sino`, `coracao`, `pao` |
| `corpo.pontos` | Forma própria: lista de `[x, y]` em volta do centro, ligada por curva. Todo ponto precisa ser visível do centro |
| `corpo.largura`, `altura`, `fundura` | Multiplicadores (1, 1) e metade da espessura no 3D (0.72) |
| `corpo.barriga`, `corpo.desenho` | `true`; `pintas`, `listras` ou `dois-tons` |
| `mascara` | `true`: mancha clara em volta dos olhos |
| `olhos` | `tipo` `redondo` ou `ponto`; `quantos` 1, 2 ou 3; `tamanho` 0.25; `distancia` 0.36; `altura` 0.16; `cilios` |
| `sobrancelhas`, `bochechas` | `true` / `false` |
| `boca` | `tipo` `sorriso`, `focinho`, `bico` ou `nenhuma`; `y` -0.24; `largura` 0.3; `dentes` `false` tira |
| `bracos` | `tipo` `tubo`, `asa` ou `nenhum`; `tamanho` 0.72; `altura` -0.12; `grosso` 0.13; `mao` 0.19 |
| `pernas` | `tipo` `tubo`, `pes` ou `nenhuma`; `tamanho` 0.42; `distancia` 0.38; `grosso` 0.14; `pe` 0.23. Sem o campo, não há pernas |
| `topo` | Lista: `orelhas-gato`, `orelhas-urso`, `orelhas-coelho`, `orelhas-caidas`, `chifres`, `antenas`, `broto`, `chama`, `topete`, `crista`, `coroa`, `gorro`, `raios`, `petalas` |
| `rabo` | `gato`, `raposa`, `bolinha`, `dino` |
| `acessorios` | Lista: `oculos`, `laco`, `laco-cabeca`, `gravata`, `capa` |
| `pecas` | Desenhos próprios, abaixo |

`laco` e `gravata` ficam no alto da barriga: com boca baixa ou corpo curto, cobrem a boca aberta. Confira "falando" na folha.

## Peças próprias

Resolvem o que o catálogo não tem: casco, mochila, logo no peito, chapéu.

```json
"pecas": [
  { "pontos": [[-0.5, 0], [-0.3, 0.5], [0.3, 0.5], [0.5, 0]], "em": [0, 0.9], "cor": "detalhe",
    "z": 0.05, "gordo": 0.3, "balanca": 0.02 }
]
```

- `pontos`: contorno fechado, relativo a `em`. Vira curva; `"reto": true` mantém os cantos.
- `em`: onde se prende no corpo, e também a junta do balanço. `giro` em radianos.
- `z`: profundidade. Negativo fica atrás do corpo. `"naFrente": true` calcula a superfície da frente.
- `gordo`: espessura no 3D (0.16). `balanca`: quanto mexe (0.04; 0 fixa).
- `"espelha": true` repete do outro lado. `"semTraco": true` tira o contorno, bom para detalhes internos.
