# Publicar na Hostinger (FTP)

O site é estático: o que vai para o servidor é o conteúdo da pasta `dist/`. **Nada é publicado sem aprovação.**

## 1. Antes de gerar

1. Preencha os dados em `src/config/company.ts` e as URLs em `src/data/products.ts`.
2. Revise as pendências em `docs/pendencias.md` (Termos de Serviço, redes sociais e URLs dos produtos).
3. Tenha os textos legais revisados por profissional habilitado e remova o aviso de "modelo" (`src/layouts/LegalLayout.astro`) só depois disso.
4. Rode `npm run company:check`: precisa dizer "Nenhuma pendência".

## 2. Gerar

```
SITE_URL=https://seu-dominio.com.br npm run build    # PowerShell: $env:SITE_URL="https://seu-dominio.com.br"; npm run build
npm run validate
```

`SITE_URL` define canonical, sitemap, `robots.txt` e Open Graph. Sem ele o build usa `https://SITE_URL_DEFAULT`.

## 3. Enviar por FTP

1. No hPanel da Hostinger, crie ou consulte a conta FTP (host, usuário, senha, porta 21).
2. No cliente FTP (FileZilla, WinSCP), **ative "mostrar arquivos ocultos"**: o `.htaccess` precisa subir.
3. Envie **o conteúdo** de `dist/` para `public_html/` (não a pasta `dist` em si). Em atualizações, substitua tudo; os arquivos em `_astro/` têm hash e podem acumular, então apague a pasta antiga antes de enviar.
4. Ative o SSL (HTTPS) no hPanel. O `.htaccess` redireciona HTTP para HTTPS.

## 4. Depois de publicar

- Abra `/`, `/privacidade/` e uma URL inexistente (deve mostrar a 404 temática).
- Confira `https://seu-dominio.com.br/robots.txt` e `/sitemap-index.xml`.
- Teste o formulário (deve abrir o WhatsApp) e os botões dos produtos (devem abrir o site de cada um).
- O `.htaccess` define uma Content-Security-Policy rígida (só recursos do próprio site). Se um dia adicionar analytics ou outro serviço externo, ajuste a política e a Política de Cookies **antes**.

## Observações

- Hospedagem estática: não há back-end. O formulário não grava dados no servidor, o que também simplifica a LGPD. Para guardar mensagens no servidor seria preciso um endpoint PHP (a Hostinger suporta) e atualizar a Política de Privacidade.
- Os clipes de vídeo do HomeLab (`public/media/`) pesam ~1,5 MB e só são baixados quando a seção aparece.
