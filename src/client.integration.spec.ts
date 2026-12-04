import { describe, it } from "vite-plus/test";
import { createPutioSocketClient } from "./client";

describe("PutioSocketClient", () => {
  it.runIf(process.env.PUTIO_SOCKJS_INTEGRATION === "1")("connects without exploding", async () => {
    const client = createPutioSocketClient({ token: "TOKEN" });

    try {
      await new Promise<void>((resolve) => {
        client.on("connect", () => {
          resolve();
        });
      });
    } finally {
      client.close();
    }
  });
});
