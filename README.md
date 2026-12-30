# Meu painel

Agenda (dia, semana e mês), finanças e investimentos, faculdade, idiomas (inglês e espanhol), trabalho e hábitos num site só, com gráficos em cada aba, que funciona no celular e no computador e pode ser instalado como app.

O site é este repositório publicado pelo GitHub Pages. **Os seus dados não ficam aqui**: ficam no repositório privado `painel-dados`, um arquivo por área (`data/agenda…`, `data/fin-2026.json` etc.). Cada alteração é enviada na hora, e as dos outros aparelhos chegam a cada 20 segundos. Sem internet, o painel abre e continua funcionando (tudo fica salvo no aparelho) e envia as alterações sozinho quando a conexão volta. Com internet lenta, abre a cópia guardada em até 3 segundos.

## Primeira configuração (uma vez só)

1. Crie um token em <https://github.com/settings/personal-access-tokens/new>:
   - **Repository access**: *Only select repositories* → `painel-dados`
   - **Permissions**: *Contents* → *Read and write*
   - Validade: a mais longa disponível
2. Abra o site, informe `seu-usuario/painel-dados` e cole o token.

## Outros aparelhos

No aparelho já conectado, vá em **Ajustes › Conectar outro aparelho** e aponte a câmera do celular para o QR code, ou copie o link e cole em “Tenho um link de conexão” (necessário no app instalado no iPhone, que guarda os dados separado do Safari). O link contém o token: não compartilhe.

## Instalar como app

- **iPhone (Safari)**: Compartilhar › Adicionar à Tela de Início.
- **Android (Chrome)**: menu ⋮ › Instalar app / Adicionar à tela inicial.
- **Computador (Chrome/Edge)**: ícone de instalar na barra de endereço.

## Quando o token vencer

O indicador no topo fica vermelho (“Reconectar GitHub”). Crie um token novo do mesmo jeito e conecte de novo; nenhum dado se perde.

## Minha cinemateca

Em <https://danielsouza2382-source.github.io/painel/cinemateca/> fica o app de filmes e séries (pasta `cinemateca/`). Ele usa o mesmo repositório privado de dados e o mesmo token do painel, num arquivo só dele: `cinemateca/filmes.json`. No mesmo navegador do painel ele já entra conectado; também pode ser instalado na tela inicial.

## Minha biblioteca

Em <https://danielsouza2382-source.github.io/painel/livros/> fica o app de livros (pasta `livros/`). Ele usa o mesmo repositório privado de dados e o mesmo token do painel, num arquivo só dele: `livros/livros.json`. A busca de capas e dados usa o Google Livros e o Open Library, que não pedem chave. No mesmo navegador do painel ou da cinemateca ele já entra conectado; também pode ser instalado na tela inicial.

## Minha trilha

Em <https://danielsouza2382-source.github.io/painel/trilha/> fica o app da trilha do curso (pasta `trilha/`). Aqui só está o currículo: as notas, as anotações e as aulas ficam no repositório privado de dados, em `trilha/trilha.json` e `trilha/aulas.json`, com o mesmo token do painel. No mesmo navegador do painel ele já entra conectado; também pode ser instalado na tela inicial.

O botão “Atualizar com o PDF do histórico” lê o Histórico Escolar do idUFF no próprio aparelho, com a biblioteca pdf.js (Mozilla, licença Apache 2.0, arquivos `pdf.js` e `pdf.worker.js`). O PDF não é enviado nem guardado.

## Provador de tattoos

Em <https://danielsouza2382-source.github.io/painel/tattoo/> fica o provador de tatuagens em 3D (pasta `tattoo/`). As tatuagens, as medidas e os desenhos enviados ficam no repositório privado de dados, em `tattoo/dados.json` e `tattoo/desenhos/`, com o mesmo token do painel. No mesmo navegador do painel ele já entra conectado; também pode ser instalado na tela inicial. O corpo e o rosto pessoais (`tattoo/avatar/`) também ficam só no repositório privado; sem conexão, o app mostra um corpo neutro. Os desenhos que já vêm no app são públicos, como o resto desta pasta. Tocar em uma tatuagem abre o menu dela no próprio corpo (cor, tamanho, girar, trocar, ocultar, remover). Há poses e caminhada, roupas e acessórios, recorte de imagem, versões salvas, texto, simulação de 10 anos e ficha para o tatuador. O corpo, a pele e o esqueleto são do MakeHuman (CC0) e o 3D usa three.js (MIT).
