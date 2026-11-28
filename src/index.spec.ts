import { expect, test } from "vite-plus/test";

test("API Sanity Checks", async () => {
  const PutioSocketClient = await import(".");

  expect(PutioSocketClient).toMatchInlineSnapshot(`
    {
      "DEFAULT_API_URL": "https://socket.put.io/socket/sockjs",
      "EVENT_TYPE": {
        "APP_VERSION_UPDATED": "app_version_updated",
        "CONNECT": "connect",
        "CUSTOM": "custom",
        "DISCONNECT": "disconnect",
        "ERROR": "error",
        "FILE_CREATE": "file_create",
        "FILE_DELETE": "file_delete",
        "FILE_MOVE": "file_move",
        "FILE_UPDATE": "file_update",
        "FRIEND_REMOVE_RECEIVED": "friend_remove_received",
        "FRIEND_REMOVE_SENT": "friend_remove_sent",
        "FRIEND_REQUEST_APPROVE_RECEIVED": "friend_request_approve_received",
        "FRIEND_REQUEST_APPROVE_SENT": "friend_request_approve_sent",
        "FRIEND_REQUEST_COUNT": "friend_request_count",
        "FRIEND_REQUEST_DENY_RECEIVED": "friend_request_deny_received",
        "FRIEND_REQUEST_DENY_SENT": "friend_request_deny_sent",
        "FRIEND_REQUEST_RECEIVED": "friend_request_received",
        "MP4_UPDATE": "mp4_update",
        "PAYMENT_UPDATE": "payment_update",
        "RECONNECT": "reconnect",
        "TRANSFERS_CLEAN": "transfers_clean",
        "TRANSFERS_COUNT": "transfers_count",
        "TRANSFER_CREATE": "transfer_create",
        "TRANSFER_DELETE": "transfer_delete",
        "TRANSFER_UPDATE": "transfer_update",
        "USER_UPDATE": "user_update",
        "ZIP_CREATE": "zip_created",
      },
      "WEBSOCKET_CLOSEEVENT_CODE": {
        "NORMAL_CLOSURE": 1000,
        "SERVER_ERROR": 1011,
        "UNAUTHORIZED": 4001,
      },
      "WEBSOCKET_ERROREVENT_CODE": {
        "CONNECTION_REFUSED": "ECONNREFUSED",
      },
      "createPutioSocketClient": [Function],
    }
  `);
});
