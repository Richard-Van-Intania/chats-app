"use client";

import { useEffect, useState } from "react";
import { NS } from "@/xmpp/namespaces";

export default function Page() {
  const [webSocket, setWebSocket] = useState<WebSocket | null>(null);

  function open() {
    const socket = new WebSocket("wss://localhost:5443/websocket", "xmpp");
    socket.onopen = () => {
      setWebSocket(socket);
    };
  }

  function login() {
    const username = "alice";
    const password = "d6f318c6bea3237ce95ec81fbbbe2146f697c30cc03effbeefb923fa7f068bfe";

    const credentials = `\0${username}\0${password}`;

    const bytes = new TextEncoder().encode(credentials);
    const encoded = btoa(String.fromCharCode(...bytes));

    webSocket?.send(`<auth xmlns="${NS.SASL}" mechanism="PLAIN">${encoded}</auth>`);
  }

  function close() {
    webSocket?.close();
  }

  useEffect(() => {
    if (webSocket) {
      webSocket.onclose = (event) => {
        console.log(event);
      };

      webSocket.onerror = (event) => {
        console.log(event);
      };

      webSocket.onmessage = (event) => {
        console.log(event);
      };

      webSocket.onopen = (event) => {
        console.log(event);
      };
    }
  }, [webSocket]);

  // useEffect(() => {
  //   if (webSocket?.readyState) {
  //     console.log(webSocket.readyState);
  //   }
  // }, [webSocket?.readyState]);

  return (
    <div className=" flex gap-x-4">
      <button type="button" onClick={open}>
        open
      </button>
      <button type="button" onClick={login}>
        login
      </button>
      <button type="button" onClick={close}>
        close
      </button>
    </div>
  );
}
