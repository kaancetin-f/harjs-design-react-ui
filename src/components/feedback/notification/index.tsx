"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import IProps from "./IProps";
import "../../../assets/css/components/feedback/notification/styles.css";
import { Direction, Status } from "../../../libs/core/application/contexts/Notification";
import { createNotificationId, normalizeStatus } from "./helpers";
import Spinner from "../spinner";
import Button from "../../form/button";
import { Icon } from "../../icons";
import { Icons } from "../../../libs/infrastructure/types";

const MAX_VISIBLE_NOTIFICATIONS = 5;
const NOTIFICATION_TIMEOUT = 3000;
const DIRECTIONS: Direction[] = ["top-left", "top-right", "bottom-left", "bottom-right"];

// Figma Notification: durum ikonları Phosphor ailesinden, renkleri CSS'te semantic ikon rolleriyle verilir
const STATUS_ICON: Record<Status, Icons> = {
  information: "Info",
  success: "CheckCircle",
  warning: "ExclamationCircle",
  error: "XCircle",
};

type NotificationItemData = {
  id: string;
  title: string;
  message?: string;
  status: Status;
  direction: Direction;
  pending?: boolean;
};

// Tek bir bildirim satırını render eder; konum ve yığın düzeni köşe kapsayıcısına aittir.
const NotificationItem = ({ item, onClose }: { item: NotificationItemData; onClose: (id: string) => void }) => {
  // variables
  const isAlert = item.status === "error" || item.status === "warning";

  return (
    <div
      className={`har-notification-item ${item.pending ? "loading" : item.status}`}
      role={isAlert ? "alert" : "status"}
      aria-live={isAlert ? "assertive" : "polite"}
      aria-atomic="true"
    >
      <span className="status-icon" aria-hidden="true">
        {item.pending ? (
          <Spinner size="sm" status="information" label="" />
        ) : (
          <Icon icon={STATUS_ICON[item.status]} size={24} />
        )}
      </span>

      <div className="content">
        <span className="title">{item.title}</span>
        {item.message ? <span className="message">{item.message}</span> : null}
      </div>

      <Button
        type="button"
        variant="borderless"
        color="gray"
        size="sm"
        shape="square"
        className="close"
        aria-label="Close"
        icon={{ element: <Icon icon="X" size={20} /> }}
        onClick={() => onClose(item.id)}
      />
    </div>
  );
};

const Notification = ({
  title = "",
  message,
  status = "information",
  direction = "bottom-left",
  trigger = false,
  duration = NOTIFICATION_TIMEOUT,
  command,
}: IProps) => {
  // refs
  const _lastTriggerRef = useRef(trigger);
  const _lastCommandRevRef = useRef(0);
  const _latestPropsRef = useRef({
    title,
    message,
    status,
    direction,
    duration,
  });
  const _timeoutsRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  // states
  const [items, setItems] = useState<NotificationItemData[]>([]);

  _latestPropsRef.current = { title, message, status, direction, duration };

  // methods
  const removeNotification = useCallback((id: string) => {
    const timeoutId = _timeoutsRef.current.get(id);
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
      _timeoutsRef.current.delete(id);
    }
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const scheduleTimeout = useCallback(
    (id: string, nextDuration: number) => {
      const existing = _timeoutsRef.current.get(id);
      if (existing !== undefined) {
        clearTimeout(existing);
        _timeoutsRef.current.delete(id);
      }

      if (nextDuration === 0 || !Number.isFinite(nextDuration)) return;

      const timeoutId = setTimeout(() => removeNotification(id), nextDuration);
      _timeoutsRef.current.set(id, timeoutId);
    },
    [removeNotification],
  );

  // useEffects
  useEffect(() => {
    const timeouts = _timeoutsRef.current;
    return () => {
      timeouts.forEach((timeoutId) => clearTimeout(timeoutId));
      timeouts.clear();
    };
  }, []);

  useEffect(() => {
    if (_lastTriggerRef.current === trigger) return;
    _lastTriggerRef.current = trigger;

    const snapshot = _latestPropsRef.current;
    const id = createNotificationId();

    setItems((prev) => [
      ...prev,
      {
        id,
        title: snapshot.title,
        message: snapshot.message,
        status: normalizeStatus(snapshot.status),
        direction: snapshot.direction,
      },
    ]);

    scheduleTimeout(id, snapshot.duration);
  }, [trigger, scheduleTimeout]);

  useEffect(() => {
    if (!command) return;
    if (_lastCommandRevRef.current === command.rev) return;
    _lastCommandRevRef.current = command.rev;

    if (command.op === "dismiss") {
      removeNotification(command.id);
      return;
    }

    const nextDuration = command.duration ?? NOTIFICATION_TIMEOUT;
    const fallbackDirection = _latestPropsRef.current.direction;

    setItems((prev) => {
      const existing = prev.find((item) => item.id === command.id);
      const nextItem: NotificationItemData = {
        id: command.id,
        title: command.title ?? existing?.title ?? "",
        message: "message" in command ? command.message : existing?.message,
        status: command.status !== undefined ? normalizeStatus(command.status) : (existing?.status ?? "information"),
        direction: existing?.direction ?? fallbackDirection,
        pending: "pending" in command ? Boolean(command.pending) : (existing?.pending ?? false),
      };

      if (!existing) return [...prev, nextItem];
      return prev.map((item) => (item.id === command.id ? nextItem : item));
    });

    scheduleTimeout(command.id, nextDuration);
  }, [command, removeNotification, scheduleTimeout]);

  if (items.length === 0) return null;

  return (
    <>
      {DIRECTIONS.map((corner) => {
        const cornerItems = items.filter((item) => item.direction === corner).slice(-MAX_VISIBLE_NOTIFICATIONS);
        if (cornerItems.length === 0) return null;

        return (
          <div key={corner} className={`har-notification ${corner}`}>
            {cornerItems.map((item) => (
              <NotificationItem key={item.id} item={item} onClose={removeNotification} />
            ))}
          </div>
        );
      })}
    </>
  );
};

export { normalizeStatus };
export default Notification;
