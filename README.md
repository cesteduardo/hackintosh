# Universo Hackintosh — site

Nova página inicial do [Universo Hackintosh](https://universohackintosh.com/portal/), com linguagem visual minimalista de página de produto: tipografia grande, muito respiro, cinzas frios e azul de ação.

Site estático, sem dependências nem etapa de build: HTML, CSS e JavaScript puros.

## Estrutura

```
index.html          página única
assets/style.css    sistema visual e responsividade
assets/main.js      menu mobile, abas, galeria, animações e contadores
assets/*.svg        ilustrações, ícones e favicon (originais)
```

## Seções

1. Navegação global e navegação local fixa
2. Faixa de atalhos (Intel, AMD, Virtualizado, Cloud, Downloads, EFI’s BASE, YouTube, Discord)
3. Hero — “Extremamente seguro, rápido e transparente.”
4. Plataformas, em abas: No seu PC (Intel, AMD) e Virtualizado e Cloud
5. Versões do macOS, em galeria horizontal (Tahoe → Big Sur)
6. Por que o Universo: números, Hackintosh Vanilla e valores
7. Perguntas frequentes
8. Últimos posts do blog
9. YouTube
10. Comunidade, com o portal atual incorporado em `iframe` e link alternativo
11. Rodapé

## Rodar localmente

```bash
python3 -m http.server 8080
```

Depois, abra http://localhost:8080.

## Publicação

Por ser estático, funciona em GitHub Pages, Netlify, Vercel ou em qualquer hospedagem comum. Basta enviar os arquivos para a raiz do domínio ou para uma subpasta.

> O `iframe` do portal só aparece se o WordPress permitir incorporação (cabeçalhos `X-Frame-Options` / `Content-Security-Policy: frame-ancestors`). Caso contrário, o botão “Abrir o portal” cobre esse caso.

## Aviso legal

Projeto independente e educacional, sem vínculo com a Apple Inc. Mac e macOS são marcas registradas da Apple Inc.
