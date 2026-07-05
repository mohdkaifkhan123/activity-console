"use client";

import { useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/store/store";
import {
  taskUpdated,
  taskAssigned,
  annotationCreated,
  markStale,
} from "@/store/tasksSlice";

const WS_URL = "ws://localhost:4000/ws";
const RECONNECT_DELAY = 3000;

export function useTaskFeed() {
  const dispatch = useDispatch<AppDispatch>();
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    let mounted = true;

    function connect() {
      if (!mounted) return;
      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onmessage = (evt) => {
        try {
          const msg = JSON.parse(evt.data);
          switch (msg.kind) {
            case "task.updated":
              dispatch(taskUpdated(msg.payload));
              break;
            case "task.assigned":
              dispatch(taskAssigned(msg.payload));
              break;
            case "annotation.created":
              dispatch(annotationCreated(msg.payload));
              break;
            default:
              break;
          }
        } catch {
          // ignore malformed messages
        }
      };

      ws.onclose = () => {
        if (mounted) {
          dispatch(markStale());
          reconnectTimer.current = setTimeout(connect, RECONNECT_DELAY);
        }
      };

      ws.onerror = () => ws.close();
    }

    connect();

    return () => {
      mounted = false;
      clearTimeout(reconnectTimer.current);
      wsRef.current?.close();
    };
  }, [dispatch]);
}
