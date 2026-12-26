# Vozes

A voz é escolha livre da pessoa: qualquer serviço, modelo local ou gravação serve, porque o programa só lê os arquivos de áudio. Pergunte se ela já tem uma voz. Não imponha uma nem instale nada sem ela pedir; sem resposta, use bichinho e siga.

| Opção | Como | Quando |
|---|---|---|
| Bichinho | Padrão. Ajuste `tom` no elenco | Prévia, humor, vídeo em qualquer língua |
| Muda | `"voz": "muda"` | Só legenda e música |
| Gravada pela pessoa | Celular, lugar quieto, uma pausa de 2 s entre as falas | Mais personalidade e nenhum custo |
| Gerada por IA | O serviço de voz que a pessoa já usa ou tem conectado | Voz com palavras, em escala |

## Onde pôr os arquivos

- **Uma faixa por personagem:** `videos/NOME/voz/PERSONAGEM.mp3`, com as falas dela em ordem e pausas longas entre elas. O programa corta nas pausas.
- **Um arquivo por fala:** `videos/NOME/voz/01.mp3`, `02.mp3`..., com o número da fala no roteiro. Mais seguro quando as falas têm pausas no meio.

mp3, wav, m4a e ogg servem. As duas formas podem se misturar com a voz de bichinho.

`AVISO ... pausas parecidas` pede para conferir os cortes. Se errados, preencha `"cortes": [[0.4, 1.6], [3.1, 4.8]]` (segundos) no elenco.

## Ao gerar por IA

- Antes de gastar, faça a prévia com bichinho e feche o texto. Estime o custo e peça o ok da pessoa se ele for relevante.
- Um pedido por personagem, com as falas separadas por pausa, mantém o mesmo tom.
- Escolha voz e sotaque da língua do público. Anote nome e código da voz no campo `jeito` da ficha, para o mascote não mudar de voz.
- Personagens que conversam precisam de vozes bem diferentes.
- Confira se o plano permite uso comercial antes de publicar.
- Não imite pessoa real nem personagem conhecido sem autorização.
