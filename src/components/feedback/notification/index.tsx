"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import IProps from "./IProps";
import "../../../assets/css/components/feedback/notification/styles.css";
import { Direction, Status } from "../../../libs/core/application/contexts/Notification";
import { createNotificationId, getStackLayer, isStacked, normalizeStatus, StackLayer } from "./helpers";
import Spinner from "../spinner";
import Button from "../../form/button";
import { Icon } from "../../icons";
import { Icons } from "../../../libs/infrastructure/types";
import useTranslation from "../../../libs/core/application/hooks/useTranslation";
import INotificationLocale from "../../../libs/core/application/locales/notification/INotificationLocale";
import NotificationTR from "../../../libs/core/application/locales/notification/tr";
import NotificationEN from "../../../libs/core/application/locales/notification/en";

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
  duration: number;
  // Süre her yeniden planlandığında değişir; zaman çizgisi animasyonu bu anahtarla baştan başlar.
  timerKey: number;
};

// Tek bir bildirim satırını render eder; konum ve yığın düzeni köşe kapsayıcısına aittir.
const NotificationItem = ({
  item,
  layer,
  edge = "top",
  closeLabel,
  onClose,
}: {
  item: NotificationItemData;
  layer?: StackLayer;
  edge?: "top" | "bottom";
  closeLabel: string;
  onClose: (id: string) => void;
}) => {
  // refs
  const _itemClassName: string[] = ["har-notification-item", item.pending ? "loading" : item.status];
  if (layer) _itemClassName.push(layer.front ? "is-front" : "is-behind");

  // variables
  const isAlert = item.status === "error" || item.status === "warning";
  const hasTimeline = !item.pending && item.duration > 0 && Number.isFinite(item.duration);
  // Yığında her katman kenardan bir adım (--space-10) ilerler; üst köşede aşağı, alt köşede yukarı.
  // Adım sayısı CSS'e sayı olarak verilir; hover veya odakta yığın açılınca CSS bu kaydırmayı kaldırır.
  const stackStyle = layer
    ? ({ "--_notification-step": edge === "top" ? layer.step : -layer.step, zIndex: layer.step + 1 } as React.CSSProperties)
    : undefined;

  return (
    <div
      className={_itemClassName.join(" ")}
      style={stackStyle}
      role={isAlert ? "alert" : "status"}
      aria-live={isAlert ? "assertive" : "polite"}
      aria-atomic="true"
    >
      <span className="status-icon" aria-hidden="true">
        {item.pending ? (
          <Spinner size="sm" status="information" label="" />
        ) : (
          // DS: halka sabit kalır, içindeki işaret çizilerek gelir; iki katman aynı ikonu farklı maskeyle gösterir.
          <>
            <span className="ring">
              <Icon icon={STATUS_ICON[item.status]} size={24} />
            </span>
            <span className="glyph">
              <Icon icon={STATUS_ICON[item.status]} size={24} />
            </span>
          </>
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
        aria-label={closeLabel}
        icon={{ element: <Icon icon="X" size={20} /> }}
        onClick={() => onClose(item.id)}
      />

      {hasTimeline ? (
        <span className="timeline" aria-hidden="true">
          <span
            key={item.timerKey}
            className="fill"
            style={{ "--_notification-duration": `${item.duration}ms` } as React.CSSProperties}
          />
        </span>
      ) : null}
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
  config,
}: IProps) => {
  // refs
  const _lastTrigger = useRef(trigger);
  const _lastCommandRev = useRef(0);
  const _latestProps = useRef({
    title,
    message,
    status,
    direction,
    duration,
  });
  _latestProps.current = { title, message, status, direction, duration };
  const _timeouts = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  // Kapanma zamanı (deadline) ve hover/odakta duraklatılan kalan süreler.
  const _deadlines = useRef<Map<string, number>>(new Map());
  const _paused = useRef<Map<string, number>>(new Map());

  // states
  const [items, setItems] = useState<NotificationItemData[]>([]);

  // hooks
  const { t } = useTranslation<INotificationLocale>(String(config?.locale ?? "tr"), {
    tr: { ...NotificationTR },
    en: { ...NotificationEN },
  });

  // methods
  const removeNotification = useCallback((id: string) => {
    const timeoutId = _timeouts.current.get(id);
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
      _timeouts.current.delete(id);
    }
    _deadlines.current.delete(id);
    _paused.current.delete(id);
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const scheduleTimeout = useCallback(
    (id: string, nextDuration: number) => {
      const existing = _timeouts.current.get(id);
      if (existing !== undefined) {
        clearTimeout(existing);
        _timeouts.current.delete(id);
      }

      if (nextDuration === 0 || !Number.isFinite(nextDuration)) return;

      const timeoutId = setTimeout(() => removeNotification(id), nextDuration);
      _timeouts.current.set(id, timeoutId);
      _deadlines.current.set(id, Date.now() + nextDuration);
    },
    [removeNotification],
  );

  // Kullanıcı bir köşedeki bildirimleri okurken (hover ya da klavye odağı) süreleri durur.
  const pauseTimers = useCallback((ids: string[]) => {
    ids.forEach((id) => {
      const timeoutId = _timeouts.current.get(id);
      const deadline = _deadlines.current.get(id);
      if (timeoutId === undefined || deadline === undefined) return;
      clearTimeout(timeoutId);
      _timeouts.current.delete(id);
      _paused.current.set(id, Math.max(0, deadline - Date.now()));
    });
  }, []);

  const resumeTimers = useCallback(
    (ids: string[]) => {
      ids.forEach((id) => {
        const remaining = _paused.current.get(id);
        if (remaining === undefined) return;
        _paused.current.delete(id);
        scheduleTimeout(id, Math.max(remaining, 1));
      });
    },
    [scheduleTimeout],
  );

  // useEffects
  useEffect(() => {
    const timeouts = _timeouts.current;
    return () => {
      timeouts.forEach((timeoutId) => clearTimeout(timeoutId));
      timeouts.clear();
    };
  }, []);

  useEffect(() => {
    if (_lastTrigger.current === trigger) return;
    _lastTrigger.current = trigger;

    const snapshot = _latestProps.current;
    const id = createNotificationId();

    setItems((prev) => [
      ...prev,
      {
        id,
        title: snapshot.title,
        message: snapshot.message,
        status: normalizeStatus(snapshot.status),
        direction: snapshot.direction,
        duration: snapshot.duration,
        timerKey: Date.now(),
      },
    ]);

    scheduleTimeout(id, snapshot.duration);
  }, [trigger, scheduleTimeout]);

  useEffect(() => {
    if (!command) return;
    if (_lastCommandRev.current === command.rev) return;
    _lastCommandRev.current = command.rev;

    if (command.op === "dismiss") {
      removeNotification(command.id);
      return;
    }

    const nextDuration = command.duration ?? NOTIFICATION_TIMEOUT;
    const fallbackDirection = _latestProps.current.direction;

    setItems((prev) => {
      const existing = prev.find((item) => item.id === command.id);
      const nextItem: NotificationItemData = {
        id: command.id,
        title: command.title ?? existing?.title ?? "",
        message: "message" in command ? command.message : existing?.message,
        status: command.status !== undefined ? normalizeStatus(command.status) : (existing?.status ?? "information"),
        direction: existing?.direction ?? fallbackDirection,
        pending: "pending" in command ? Boolean(command.pending) : (existing?.pending ?? false),
        duration: nextDuration,
        timerKey: Date.now(),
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
        const cornerItems = items.filter((item) => item.direction === corner);
        if (cornerItems.length === 0) return null;

        // Sınır aşılınca bildirimler üst üste yığılır; kapandıkça sayı düşerse liste yeniden açılır.
        const stacked = isStacked(cornerItems.length);

        return (
          <div
            key={corner}
            className={`har-notification ${corner}${stacked ? " is-stacked" : ""}`}
            onMouseEnter={() => pauseTimers(cornerItems.map((item) => item.id))}
            onMouseLeave={(event) => {
              if (!event.currentTarget.contains(document.activeElement)) resumeTimers(cornerItems.map((item) => item.id));
            }}
            onFocus={() => pauseTimers(cornerItems.map((item) => item.id))}
            onBlur={(event) => {
              const next = event.relatedTarget as Node | null;
              if (!next || !event.currentTarget.contains(next)) resumeTimers(cornerItems.map((item) => item.id));
            }}
          >
            {cornerItems.map((item, index) => (
              <NotificationItem
                key={item.id}
                item={item}
                layer={stacked ? getStackLayer(index, cornerItems.length) : undefined}
                edge={corner.startsWith("top") ? "top" : "bottom"}
                closeLabel={t("Notification.Close")}
                onClose={removeNotification}
              />
            ))}
          </div>
        );
      })}
    </>
  );
};

NotificationItem.displayName = "NotificationItem";
Notification.displayName = "Notification";

export { normalizeStatus };
export default Notification;
