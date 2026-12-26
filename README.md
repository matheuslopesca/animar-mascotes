# Animar desenhos e mascotes

![Mascotes de exemplo](exemplos.jpg)

Skill para assistentes de IA, com o programa junto. Cria um mascote do zero, ou parte de um desenho pronto, e anima em 2D ou 3D.

Não depende de uma IA específica: funciona com qualquer assistente que leia arquivos e rode comandos, e também sem IA.

## Instalar

1. Baixe o projeto (Code, depois Download ZIP) ou clone o repositório.
2. Entregue ao seu assistente de um destes jeitos:
   - **Ele aceita skills no formato `SKILL.md`:** coloque a pasta `animar-mascotes` na pasta de skills dele, ou envie o zip nas configurações.
   - **Ele não tem skills:** abra a pasta no assistente e peça "Leia o `SKILL.md` e siga as instruções".

O assistente precisa poder rodar comandos e gravar arquivos. Se ele só conversa, ainda ajuda a criar o mascote e o roteiro, e você gera o vídeo pelos comandos abaixo.

Depois, peça: "Crie um mascote para a minha padaria" ou "Anime este desenho".

## Usar por comando, sem IA

Precisa de ffmpeg, Node 18+, Python 3.9+ com numpy e Pillow.

```
cd estudio
npm install && npx playwright install chromium
pip install numpy pillow
python3 produzir.py exemplo-2d
```

O vídeo sai em `videos/exemplo-2d/out/final.mp4`.

## Voz

Use a que quiser: gravada no celular, de um serviço de IA ou de um modelo gratuito. Basta pôr o áudio na pasta `voz` do vídeo, como explica `referencias/vozes.md`. Sem áudio, o mascote fala em sons de bichinho, com legenda.

## O que vem

- `SKILL.md` e `referencias/`: o passo a passo.
- `estudio/`: o programa, cinco mascotes de exemplo e três roteiros.
- `LICENCAS.md`: de onde vem cada parte.

## Licença

MIT: pode usar, alterar, distribuir e vender, inclusive em projetos comerciais, mantendo o aviso de licença. As partes de terceiros estão em `LICENCAS.md`; a fonte Baloo 2 segue a SIL Open Font License, que permite uso comercial, mas não a venda da fonte sozinha.
