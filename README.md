# The Oldest View — página de fã

Página estática sobre *The Oldest View* (Kane Pixels) e o Valley View Center, em Dallas.
HTML + CSS + JS puros, sem build e sem dependências.

## Estrutura

| Caminho | O que é |
| --- | --- |
| `index.html` | Página única: hero, o que é, cronologia, episódios, o gigante, curiosidades |
| `css/estilo.css` | Tema (betão frio + sinal de saída), hero, cronologia, cartões, texturas |
| `js/script.js` | Lanterna do cursor, revelação ao scroll, rotação do gigante, relógio REC, ambiente Web Audio |
| `vercel.json` | `cleanUrls` |

## Ligações externas usadas

- Playlist oficial: <https://youtube.com/playlist?list=PLVAh-MgDVqvAwoFF5hJmtRrx86Yw-pdN1> (incorporada com `youtube-nocookie` e `loading="lazy"`)
- Canal: <https://www.youtube.com/@kanepixels>
- Wikipédia: <https://en.wikipedia.org/wiki/The_Oldest_View>

## Local

```powershell
cd "C:\Users\JCPereira\Desktop\Filipe Pereira\the-oldest-view"
python -m http.server 5501
```

Ou abre `index.html` diretamente no browser.

## Publicação

```powershell
git add -A
git commit -m "..."
git push
```

Deploy manual: `vercel deploy --prod` (CLI global, sem `npx`).

## Notas

- O som ambiente está **desligado por omissão** e só arranca depois de um clique (política dos browsers).
- Respeita `prefers-reduced-motion`: sem animações, sem lanterna e sem rotação do gigante.
- Conteúdo escrito de propósito para esta página; a série e as personagens pertencem a Kane Pixels.
