# Podcast Manager (Node.js + TypeScript)

Servidor HTTP simples para gerenciar episódios de podcast, gerar feed RSS, gerenciar subscrições e coletar métricas básicas.

Instalação:

```bash
cd podcast-app
npm install
npm run build
npm start
```

Durante o desenvolvimento:

```bash
npm run dev
```

Endpoints principais:
- `GET /health` — status básico
- `POST /episodes` — enviar episódio (JSON com `title`, `description`, `audioBase64`)
- `GET /feed.xml` — RSS feed
- `POST /subscribe` — subscrever (JSON com `email`)
- `GET /analytics` — métricas simples

Os arquivos de áudio são armazenados em `uploads/` e os dados em `data/`.
