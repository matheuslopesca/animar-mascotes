# Da ideia ao mascote

Objetivo: chegar a um mascote aprovado em até três rodadas, com a pessoa escolhendo entre desenhos, não respondendo a questionário.

## 1. Perguntar pouco

Aproveite o que ela já disse, o site e a marca dela. Do que faltar, pergunte de uma vez, no máximo três coisas:

1. **Para que serve?** Marca, canal, produto, escola, presente. Quem vai ver?
2. **Que jeito ele tem?** Dê pares para escolher: calmo ou agitado, sabichão ou atrapalhado, doce ou irônico.
3. **O que não pode faltar ou não pode ter?** Cores da marca, bicho, objeto, algo proibido.

Se ela não souber, ou se não estiver por perto, não espere: assuma, diga o que assumiu e desenhe.

## 2. Pensar em quatro origens

Quatro propostas de origens diferentes, não quatro cores do mesmo bicho:

- **O produto vivo:** o objeto ou resultado do que ela faz (um pão, uma gota, um recibo).
- **O bicho com motivo:** um animal ligado ao jeito da marca, não o óbvio do setor.
- **A ideia com corpo:** um sentimento ou conceito (a pressa, a dúvida, a segunda-feira).
- **A criatura:** um ser que não existe, feito de forma simples mais um traço estranho.

Para cada uma: nome curto e fácil de falar, uma frase de personalidade, um defeito simpático e **um** traço marcante. O defeito gera piada; o traço faz reconhecer.

## 3. Regras de desenho

- Reconhecível só pela sombra. Se a silhueta é uma bola, falta traço marcante.
- Legível em 64 pixels.
- Três cores, mais o contorno. A do corpo contrasta com os fundos em que ele vai aparecer.
- O contorno é uma versão bem escura da cor do corpo, não preto puro.
- Olhos grandes e baixos parecem mais fofos; pequenos e altos, mais adultos.
- Boca livre: nada na frente dela, nem quando aberta.
- Original. Se lembrar um personagem conhecido, mude forma, cor e traço marcante. Isso não substitui uma busca de marca, que a pessoa deve fazer antes de registrar.

## 4. Mostrar

Escreva quatro fichas (`mascotes/NOME/mascote.json`, campos em `ficha.md`; os modelos `pipo`, `luma`, `tico` e `bento` são pontos de partida, não propostas) e rode:

`node propostas.cjs nome1 nome2 nome3 nome4 propostas.jpg`

A folha traz cada um com nome, frase, miniatura e silhueta. Abra e corrija antes de mostrar. Ao mostrar, **recomende um** e diga por quê em uma frase. Aceite misturas: "o corpo do 1 com a orelha do 3".

## 5. Ajustar e fechar

- Na segunda rodada, faça duas ou três variações do escolhido, mudando uma coisa por vez: proporção, olhos ou cor.
- Gere a folha de modelo (`node modelo.cjs NOME`) e, para ele já nascer vivo, uma figurinha acenando.
- Aprovado, escreva na ficha `nome`, `frase` e `jeito` (como fala, o que nunca diz, bordão). Os próximos vídeos partem disso.

Se a pessoa preferir um desenho de ilustrador ou de um gerador de imagens, peça: corpo inteiro, de frente, braços afastados do corpo, fundo liso, sem sombra no chão. Depois siga `desenho-pronto.md`.
