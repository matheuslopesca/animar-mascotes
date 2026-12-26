---
name: animar-mascotes
description: Criar um mascote do zero ou a partir de um desenho e animá-lo em 2D ou 3D, com fala, legenda e som, em vídeo ou figurinha. Use quando pedirem para animar um desenho, personagem, logo ou mascote.
---

# Animar desenhos e mascotes

Leva a pessoa de "não tenho nada" ou "tenho este desenho" até um mascote que fala e se mexe. Entrega MP4 (em pé, quadrado, retrato ou deitado) e figurinhas em laço com fundo transparente. O mesmo mascote serve ao 2D e ao 3D.

Responda na língua da pessoa. Entregue o vídeo pronto, não só o plano.

## 1. Preparar o estúdio

O programa fica na pasta `estudio/`. Procure nesta ordem e **copie para um disco local** antes de usar:

1. ao lado deste arquivo, dentro da pasta `animar-mascotes`;
2. um `animar-mascotes.zip` que a pessoa enviar.

Se não achar, peça o arquivo `animar-mascotes.zip`. Não refaça o programa de memória.

Precisa de ffmpeg, Node 18 ou mais novo com playwright e Chromium, e Python 3 com numpy e Pillow. O que faltar: `npm install && npx playwright install chromium` e `pip install numpy pillow`. Se o Chromium já existir em outro lugar, informe o caminho em `CHROMIUM=/caminho`.

As pastas `referencias/` ficam ao lado de `estudio/`. Leia só a que a etapa pede.

## 2. Descobrir de onde se parte

| A pessoa tem | Caminho |
|---|---|
| Nada, ou só uma ideia | `referencias/criar-mascote.md`: quatro propostas desenhadas, escolha e ajuste |
| Desenho simples (rabisco, logo, bichinho de formas básicas) | Ofereça recriar em ficha: fica melhor em 3D e dispensa recorte. `referencias/ficha.md` |
| Desenho cujo traço precisa ser mantido (PNG, JPG, foto de papel, SVG) | `referencias/desenho-pronto.md`: recorte em peças com juntas |
| Mascote já feito aqui | Vá para a etapa 4 |

Só anime desenho que a pessoa fez, encomendou ou pode usar. Personagem famoso de outra empresa: ofereça criar um original com o mesmo espírito, sem copiar a aparência.

## 3. Fechar o mascote

1. `node modelo.cjs NOME` gera `mascotes/NOME/folha.jpg`, com humores e ações em 2D e ângulos em 3D. Abra e confira: boca sem nada na frente em "falando", acessórios presos, braços visíveis em "acenar".
2. Mostre a folha à pessoa e peça uma aprovação só, do conjunto. Ajuste o que ela disser.
3. Guarde a pasta `mascotes/NOME/` onde a pessoa possa reutilizar. Ela é o mascote.

## 4. Escolher 2D ou 3D

- **2D:** visual de desenho animado; um vídeo de 12 s leva perto de 10 s para ser feito. Padrão para piada, rotina de posts e figurinha.
- **3D:** boneco de vinil com luz e sombra; perto de 1 min para 16 s, sem placa de vídeo. Padrão para apresentação e conversa entre personagens. Desenho recortado vira papel grosso: bonito de frente, sem costas próprias.

Se a pessoa não disser, faça a prévia nos dois (muda só `modo`) e recomende um.

## 5. Roteiro

Copie `videos/exemplo-2d/roteiro.json` ou `exemplo-3d` para `videos/NOME/roteiro.json`. Campos em `referencias/roteiro.md`.

- Uma situação por vídeo, entendida sem som. Nos 2 primeiros segundos, algo já acontece.
- Até 7 palavras por fala; 4 a 10 falas; 10 a 30 s.
- O humor muda ao longo do vídeo, e a ação combina com a fala.
- O mascote tem um jeito fixo. Decida pela personalidade, não pela piada.
- Final com uma frase e, se houver, um botão com o endereço.

`python3 produzir.py NOME previa` faz uma folha de quadros em segundos (`videos/NOME/out/folha.jpg`). Acerte tudo nela antes do vídeo inteiro.

## 6. Voz

Sem configurar nada, cada personagem fala em "bichinho": sílabas sintetizadas, sem palavras, com legenda. É de graça e não depende de licença. Para voz com palavras, a pessoa usa a que quiser (gravação, serviço ou modelo): veja `referencias/vozes.md`. Não clone a voz de uma pessoa sem autorização dela.

## 7. Produzir e conferir

`python3 produzir.py NOME` corta as falas, encaixa no tempo, faz trilha e efeitos, desenha, monta e mede. Sai em `videos/NOME/out/final.mp4`.

- Só entregue se terminar em `OK`. `AVISO` e `CONFERIR` dizem o que acertar.
- Extraia quadros do MP4 e olhe: texto sem cobrir rosto, ninguém cortado, boca mexendo em quem fala.
- Você não ouve o áudio. Diga isso e aponte o trecho que a pessoa deve escutar.

Figurinhas: `node figurinha.cjs NOME acenar 2d` (WebP, GIF e WebM transparentes, laço de 2 s). Faça três ou quatro ações quando a pessoa quiser usar em conversa ou no site.

## 8. Gesto ou objeto próprio

Se a piada pede algo que o automático não faz, crie `videos/NOME/extra.js` (fim de `referencias/roteiro.md`). Cada quadro é função do tempo: sem relógio e sem acaso.

## 9. Entrega

Entregue o vídeo, a pasta do mascote e o roteiro. Diga em poucas linhas o que foi feito, o que você conferiu e o que falta decidir. Não publique nada sem a pessoa pedir.
