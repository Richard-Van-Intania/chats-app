"use client";

import { useState } from "react";
import { NS } from "@/xmpp/namespaces";

// serialize
function createOpenFrame(): string {
  const open = document.createElementNS(NS.FRAMING, "open");
  open.setAttribute("to", "localhost");
  open.setAttribute("version", "1.0");
  const xml = new XMLSerializer().serializeToString(open);
  return xml;
}

export default function Page() {
  const [webSocket, setWebSocket] = useState<WebSocket | null>(null);

  const [text, setText] = useState<string>("");

  function open() {
    const socket = new WebSocket("wss://localhost:5443/websocket", "xmpp");

    socket.onopen = () => {
      if (socket.protocol === "xmpp" && socket.readyState === WebSocket.OPEN) {
        setWebSocket(socket);
        socket.send(createOpenFrame());
      }
    };

    socket.onmessage = (event) => {
      console.log("Received:", event.data);
      const { documentElement } = new DOMParser().parseFromString(event.data, "application/xml");
      if (documentElement.localName === "success" && documentElement.namespaceURI === NS.SASL) {
        socket.send(createOpenFrame());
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

    const auth = document.createElementNS(NS.SASL, "auth");
    auth.setAttribute("mechanism", "PLAIN");
    auth.textContent = encoded;

    const xml = new XMLSerializer().serializeToString(auth);
    console.log(xml);

    webSocket?.send(xml);
  }

  function close() {
    webSocket?.close();
  }

  function bind() {
    const iq = document.createElementNS(NS.CLIENT, "iq");
    const id = crypto.randomUUID();
    iq.setAttribute("id", id);
    iq.setAttribute("type", "set");

    const bind = document.createElementNS(NS.BIND, "bind");
    iq.appendChild(bind);

    const xml = new XMLSerializer().serializeToString(iq);
    webSocket?.send(xml);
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
