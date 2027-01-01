import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { createNanoEvents } from "nanoevents";
import createSocketEventHandler from "./socketEventHandler";
import type { EventMap } from "./types";
import { TestSocket } from "../test/socket";

const fixture = () => {
  const socket = new TestSocket();
  const eventEmitter = createNanoEvents<EventMap>();
  const reconnect = vi.fn();
  const onConnect = vi.fn();

  const handler = createSocketEventHandler({
    token: "TOKEN",
    socket,
    eventEmitter,
    reconnect,
    onConnect,
  });

  return { socket, eventEmitter, reconnect, onConnect, handler };
};

describe("socket event handler", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("delivers messages and warns for malformed payloads", () => {
    const { socket, eventEmitter } = fixture();
    const listener = vi.fn();
    eventEmitter.on("user_update", listener);
    socket.onmessage?.(
      new MessageEvent("message", {
        data: '{"type":"user_update","value":{"account_active":false}}',
      }),
    );
    expect(listener).toHaveBeenCalledWith({ account_active: false });
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    socket.onmessage?.(new MessageEvent("message", { data: "null" }));
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it("rejects frames without a string event type and emits nothing", () => {
    const { socket, eventEmitter } = fixture();
    const emit = vi.spyOn(eventEmitter, "emit");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    const frames = [
      "null",
      "[]",
      '"message"',
      '{"value":{"account_active":false}}',
      '{"type":123,"value":1}',
      '{"type":null,"value":1}',
      '{"type":{"name":"user_update"},"value":1}',
    ];

    for (const data of frames) {
      socket.onmessage?.(new MessageEvent("message", { data }));
    }

    expect(warn).toHaveBeenCalledTimes(frames.length);

    for (const [message, error] of warn.mock.calls) {
      expect(message).toBe("Could not deserialize message payload: ");
      expect(error).toBeInstanceOf(Error);
    }

    expect(emit).not.toHaveBeenCalled();
  });

  it("delivers unknown event types and extra fields unchanged", () => {
    const { socket, eventEmitter } = fixture();
    const emit = vi.spyOn(eventEmitter, "emit");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    socket.onmessage?.(
      new MessageEvent("message", {
        data: '{"type":"future_event","value":{"id":1},"extra":"ignored"}',
      }),
    );
    expect(emit).toHaveBeenCalledWith("future_event", { id: 1 });
    expect(warn).not.toHaveBeenCalled();
  });

  it("resets heartbeat and reconnects once despite overlapping error/close callbacks", () => {
    const { socket, reconnect } = fixture();
    socket.open();
    const oldError = socket.onerror?.bind(socket);
    const oldClose = socket.onclose?.bind(socket);
    vi.advanceTimersByTime(11_000);
    socket.dispatchEvent(new Event("heartbeat"));
    vi.advanceTimersByTime(11_000);
    expect(reconnect).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1000);
    oldError?.(Object.assign(new Event("error"), { code: "ECONNREFUSED" }));
    oldClose?.(new CloseEvent("close", { code: 1006 }));
    expect(socket.close).toHaveBeenCalledTimes(1);
    expect(reconnect).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("does not close an already closing socket at the heartbeat deadline", () => {
    const { socket, reconnect } = fixture();
    socket.open();
    socket.readyState = 2;
    vi.advanceTimersByTime(12_000);
    expect(socket.close).not.toHaveBeenCalled();
    expect(reconnect).toHaveBeenCalledTimes(1);
  });

  it("removes listeners and ignores captured callbacks after explicit close", () => {
    const { socket, handler, onConnect } = fixture();
    const open = socket.onopen?.bind(socket);
    const message = socket.onmessage?.bind(socket);
    handler.close();
    handler.close();
    open?.(new Event("open"));
    message?.(new MessageEvent("message", { data: "null" }));
    socket.dispatchEvent(new Event("heartbeat"));
    expect(onConnect).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
    expect(socket.close).toHaveBeenCalledTimes(1);
  });
});
