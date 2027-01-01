"use client";

import { useState } from "react";
import { NS } from "@/xmpp/namespaces";

const OPEN_FRAME = `<open xmlns='${NS.FRAMING}' to='localhost' version='1.0' />`;

export default function Page() {
  const [webSocket, setWebSocket] = useState<WebSocket | null>(null);

  const [text, setText] = useState<string>("");

  function open() {
    const socket = new WebSocket("wss://localhost:5443/websocket", "xmpp");

    socket.onopen = () => {
      if (socket.protocol === "xmpp" && socket.readyState === WebSocket.OPEN) {
        setWebSocket(socket);
        socket.send(OPEN_FRAME);
      }
    };

    socket.onmessage = (event) => {
      console.log("Received:", event.data);
      const { documentElement } = new DOMParser().parseFromString(event.data, "application/xml");
      if (documentElement.localName === "success" && documentElement.namespaceURI === NS.SASL) {
        socket.send(OPEN_FRAME);
      }
    };

    socket.onerror = (event) => {
      console.error("Error:", event);
    };

    socket.onclose = (event) => {
      console.log("Closed:", event.code, event.reason);
      setWebSocket(null);
    };
  }

  function login() {
    const username = "alice";
    const password = "d6f318c6bea3237ce95ec81fbbbe2146f697c30cc03effbeefb923fa7f068bfe";

    const credentials = `\0${username}\0${password}`;

    const bytes = new TextEncoder().encode(credentials);
    const encoded = btoa(String.fromCharCode(...bytes));

    webSocket?.send(`<auth xmlns='${NS.SASL}' mechanism='PLAIN'>${encoded}</auth>`);
  }

  function close() {
    webSocket?.close();
  }

  function bind() {
    webSocket?.send(`<iq xmlns="jabber:client" type="set" id="${crypto.randomUUID()}">
    <bind xmlns="urn:ietf:params:xml:ns:xmpp-bind">
    </bind>
</iq>`);
  }

  function send() {
    webSocket?.send(text.trim());
  }

  return (
    <div>
      <div className=" flex gap-x-4">
        <button type="button" onClick={open}>
          open
        </button>
        <button type="button" onClick={login}>
          login
        </button>
        <button type="button" onClick={bind}>
          bind
        </button>
        <button type="button" onClick={close}>
          close
        </button>
      </div>
      <div>
        <label htmlFor="xml-input">xml</label>
        <input id="xml-input" type="text" value={text} onChange={(e) => setText(e.target.value)} placeholder="Enter your xml" className=" w-full" />
        <button type="button" onClick={send}>
          send
        </button>
      </div>
    </div>
  );
}
