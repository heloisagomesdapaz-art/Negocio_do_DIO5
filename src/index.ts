import { createServer } from './server';

const port = process.env.PORT ? Number(process.env.PORT) : 3000;

const server = createServer();
server.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Podcast Manager running on http://localhost:${port}`);
});
