import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import type { Application } from 'express';

export interface StartedServer {
  baseUrl: string;
  close: () => Promise<void>;
}

export async function startTestServer(app: Application): Promise<StartedServer> {
  const server: Server = await new Promise((resolve, reject) => {
    const instance = app.listen(0, '127.0.0.1', () => resolve(instance));
    instance.once('error', reject);
  });

  const address = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${address.port}`;

  return {
    baseUrl,
    close: () =>
      new Promise((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      }),
  };
}
