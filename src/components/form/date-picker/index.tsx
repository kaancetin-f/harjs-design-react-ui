"use client";

import React, { useEffect, useRef, useState } from "react";
import ReactDOM from "react-dom";
import Props from "./Props";
import "../../../assets/css/components/form/date-picker/styles.css";
import Input from "../input";
import { Option } from "../../../libs/infrastructure/types";
import Button from "../button";
import Alert from "../../feedback/alert";
import DATE from "./DATE";
import {
  clampCalendarPosition,
  getEndTimeMinConstraint,
  isDayBefore,
  isEndBeforeStart,
  isIncompleteYear,
  isTimeBefore,
  NATIVE_DATE_PICKER_QUERY,
  shouldDisableEndHour,
  shouldDisableEndMinute,
  shouldUseNativeDatePicker,
  type CalendarDay,
  type ClockTime,
} from "./helpers";
import DatePickerTR from "../../../libs/core/application/locales/date-picker/tr";
import DatePickerEN from "../../../libs/core/application/locales/date-picker/en";
import IDatePickerLocale from "../../../libs/core/application/locales/date-picker/IDatePickerLocale";
import useTranslation from "../../../libs/core/application/hooks/useTranslation";
import Flex from "../../layout/grid-system/flex/Flex";
import Utils from "../../../libs/infrastructure/shared/Utils";
import Tooltip from "../../feedback/tooltip";
import { Icon } from "../../icons";
import useValidationScroll from "../../../libs/core/application/hooks/useValidationScroll";

// Açılır panel ile input arasındaki boşluk (px): --space-4.
const POPUP_GAP = 4;
// Saat listelerinin üst fade yüksekliği (px): --space-24. Seçili saat bu alanın altına kaydırılır.
const CLOCK_FADE = 24;

const DatePicker: React.FC<Props> = ({
  variant = "outlined",
  color = "gray",
  border,
  size = "md",
  value,
  onChange,
  config,
  validation,
  multiple,
  direction,
  ...attributes
}) => {
  // variables
  const isOnlyClock = Boolean(config?.isOnlyClock);
  const isClock = Boolean(config?.isClock) || isOnlyClock;

  // refs
  const _datePicker = useRef<HTMLDivElement>(null);
  const _harCalendar = useRef<HTMLDivElement>(null);
  const _harClock = useRef<HTMLDivElement>(null);
  const _placeholder = useRef<HTMLLabelElement>(null);
  const _calendarHeader = useRef<HTMLDivElement>(null);
  const _calendarFooter = useRef<HTMLDivElement>(null);
  const _clockHeader = useRef<HTMLDivElement>(null);
  const _clockFooter = useRef<HTMLDivElement>(null);
  const _currentDate = useRef<Date>(new Date()).current;
  const _beginDate = useRef<HTMLInputElement>(null);
  const _endDate = useRef<HTMLInputElement>(null);

  // Initial parsed values
  const initStart = multiple ? (value?.start ? DATE.Parse(String(value.start), isClock, isOnlyClock) : null) : null;
  const initEnd = multiple ? (value?.end ? DATE.Parse(String(value.end), isClock, isOnlyClock) : null) : null;
  const initSingle = !multiple && value ? DATE.Parse(String(value), isClock, isOnlyClock) : null;

  // refs -> Start Date or Single
  const _year = useRef<number>(initStart?.year ?? initSingle?.year ?? _currentDate.getFullYear());
  const _month = useRef<number>(
    initStart ? initStart.month - 1 : initSingle ? initSingle.month - 1 : _currentDate.getMonth(),
  );
  const _day = useRef<number | null>(initStart?.day ?? initSingle?.day ?? null);
  const _hours = useRef<number>(initStart?.hours ?? initSingle?.hours ?? 0);
  const _minutes = useRef<number>(initStart?.minutes ?? initSingle?.minutes ?? 0);
  // refs -> End Date (Multiple)
  const _endYear = useRef<number>(initEnd?.year ?? _currentDate.getFullYear());
  const _endMonth = useRef<number>(initEnd ? initEnd.month - 1 : _currentDate.getMonth());
  const _endDay = useRef<number | null>(initEnd?.day ?? null);
  const _endHours = useRef<number>(initEnd?.hours ?? 0);
  const _endMinutes = useRef<number>(initEnd?.minutes ?? 0);
  // refs -> List Elements
  const _hoursListElement = useRef<HTMLUListElement>(null);
  const _hoursLiElements = useRef<(HTMLLIElement | null)[]>([]);
  const _minutesListElement = useRef<HTMLUListElement>(null);
  const _minutesLiElements = useRef<(HTMLLIElement | null)[]>([]);

  // states
  const [calendarIsOpen, setCalendarIsOpen] = useState<boolean>(false);
  const [useNativePicker, setUseNativePicker] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return shouldUseNativeDatePicker(navigator.userAgent, window.matchMedia(NATIVE_DATE_PICKER_QUERY).matches);
  });
  const [calendarDays, setCalendarDays] = useState<React.ReactNode[]>([]);
  const [years, setYears] = useState<Option[]>([]);
  const [hours, setHours] = useState<React.ReactNode>();
  const [minutes, setMinutes] = useState<React.ReactNode>();
  const [dateChanged, setDateChanged] = useState<boolean>(false);
  const [timeChanged, setTimeChanged] = useState<boolean>(false);
  // states => Start Date or Single
  const [selectedYear, setSelectedYear] = useState<number>(_year.current);
  const [selectedMonth, setSelectedMonth] = useState<number>(_month.current);
  const [selectedDay, setSelectedDay] = useState<number | null>(_day.current);
  const [selectedHours, setSelectedHours] = useState<number>(_hours.current);
  const [selectedMinutes, setSelectedMinutes] = useState<number>(_minutes.current);
  // states => End Date (Multiple)
  const [selectedEndYear, setSelectedEndYear] = useState<number>(_endYear.current);
  const [selectedEndMonth, setSelectedEndMonth] = useState<number>(_endMonth.current);
  const [selectedEndDay, setSelectedEndDay] = useState<number | null>(_endDay.current);
  const [selectedEndHours, setSelectedEndHours] = useState<number>(_endHours.current);
  const [selectedEndMinutes, setSelectedEndMinutes] = useState<number>(_endMinutes.current);

  // states => Elle yazılırken yılı henüz tamamlanmamış değer
  const [draft, setDraft] = useState<{ field: "start" | "end"; value: string } | null>(null);

  // states => Aktif alan
  const [activeField, setActiveField] = useState<"start" | "end">("start");
  // states => Date Picker View (Navigasyon ayı ve yılı)
  const [viewYear, setViewYear] = useState<number>(_year.current);
  const [viewMonth, setViewMonth] = useState<number>(_month.current);

  // variables
  const _inputsFieldClassNames: string[] = ["inputs-field"];

  _inputsFieldClassNames.push(
    ...Utils.GetClassName(
      variant ?? "outlined",
      undefined,
      !Utils.IsNullOrEmpty(validation?.text) ? "red" : attributes.disabled ? "gray" : color,
      border ?? { radius: "4" },
      size,
      undefined,
      attributes.className,
    ),
  );
  if (attributes.disabled) _inputsFieldClassNames.push("disabled");

  // hooks
  const { t } = useTranslation<IDatePickerLocale>(String(config?.locale ?? "tr"), {
    tr: { ...DatePickerTR },
    en: { ...DatePickerEN },
  });
  useValidationScroll(_datePicker, validation);

  // variables
  const weekdays = [
    t("DatePicker.Mon"),
    t("DatePicker.Tue"),
    t("DatePicker.Wed"),
    t("DatePicker.Thu"),
    t("DatePicker.Fri"),
    t("DatePicker.Sat"),
    t("DatePicker.Sun"),
  ];

  const months = [
    { value: 0, text: t("DatePicker.January") },
    { value: 1, text: t("DatePicker.February") },
    { value: 2, text: t("DatePicker.March") },
    { value: 3, text: t("DatePicker.April") },
    { value: 4, text: t("DatePicker.May") },
    { value: 5, text: t("DatePicker.June") },
    { value: 6, text: t("DatePicker.July") },
    { value: 7, text: t("DatePicker.August") },
    { value: 8, text: t("DatePicker.September") },
    { value: 9, text: t("DatePicker.October") },
    { value: 10, text: t("DatePicker.November") },
    { value: 11, text: t("DatePicker.December") },
  ];

  const isEndActive = Boolean(multiple) && activeField === "end";
  const activeHoursRef = isEndActive ? _endHours : _hours;
  const activeMinutesRef = isEndActive ? _endMinutes : _minutes;

  const setActiveSelectedHours = isEndActive ? setSelectedEndHours : setSelectedHours;
  const setActiveSelectedMinutes = isEndActive ? setSelectedEndMinutes : setSelectedMinutes;

  const minRaw =
    attributes.min === undefined || attributes.min === null || attributes.min === "" ? "" : String(attributes.min);

  const externalMinBound = (() => {
    if (!minRaw || multiple) return null;

    const parsed = DATE.Parse(minRaw, isClock, isOnlyClock);

    if (isOnlyClock) {
      return {
        day: null as CalendarDay | null,
        time: { hours: parsed.hours, minutes: parsed.minutes } as ClockTime,
      };
    }

    if (!Number.isFinite(parsed.year) || !Number.isFinite(parsed.month) || !Number.isFinite(parsed.day)) {
      return null;
    }

    return {
      day: { year: parsed.year, month: parsed.month - 1, day: parsed.day } as CalendarDay,
      time: { hours: parsed.hours || 0, minutes: parsed.minutes || 0 } as ClockTime,
    };
  })();

  const getStartDay = (): CalendarDay | null =>
    _day.current !== null ? { year: _year.current, month: _month.current, day: _day.current } : null;

  const getEndDay = (): CalendarDay | null =>
    _endDay.current !== null ? { year: _endYear.current, month: _endMonth.current, day: _endDay.current } : null;

  const getStartTime = (): ClockTime => ({ hours: _hours.current, minutes: _minutes.current });

  const getMinDayForDisable = (): CalendarDay | null => {
    if (multiple && isEndActive) return getStartDay();
    if (!multiple) return externalMinBound?.day ?? null;
    return null;
  };

  const getActiveTimeMin = (): ClockTime | null => {
    if (multiple && isEndActive) {
      return getEndTimeMinConstraint({
        isOnlyClock,
        startDay: getStartDay(),
        endDay: getEndDay(),
        startTime: getStartTime(),
      });
    }

    if (!multiple && externalMinBound) {
      return getEndTimeMinConstraint({
        isOnlyClock,
        startDay: externalMinBound.day,
        endDay: getStartDay(),
        startTime: externalMinBound.time,
      });
    }

    return null;
  };

  const clampEndTimeToStart = () => {
    const minTime = getActiveTimeMin();
    if (!minTime) return;
    if (!isTimeBefore({ hours: _endHours.current, minutes: _endMinutes.current }, minTime)) return;

    _endHours.current = minTime.hours;
    _endMinutes.current = minTime.minutes;
    setSelectedEndHours(minTime.hours);
    setSelectedEndMinutes(minTime.minutes);
  };

  const clampSingleToMin = () => {
    if (!externalMinBound) return;

    if (isOnlyClock) {
      if (!isTimeBefore({ hours: _hours.current, minutes: _minutes.current }, externalMinBound.time)) return;
      _hours.current = externalMinBound.time.hours;
      _minutes.current = externalMinBound.time.minutes;
      setSelectedHours(_hours.current);
      setSelectedMinutes(_minutes.current);
      return;
    }

    const currentDay = getStartDay();
    if (!currentDay || !externalMinBound.day) return;

    if (
      isEndBeforeStart(
        { ...currentDay, hours: isClock ? _hours.current : 0, minutes: isClock ? _minutes.current : 0 },
        {
          ...externalMinBound.day,
          hours: isClock ? externalMinBound.time.hours : 0,
          minutes: isClock ? externalMinBound.time.minutes : 0,
        },
        isClock,
      )
    ) {
      _year.current = externalMinBound.day.year;
      _month.current = externalMinBound.day.month;
      _day.current = externalMinBound.day.day;
      setSelectedYear(_year.current);
      setSelectedMonth(_month.current);
      setSelectedDay(_day.current);

      if (isClock) {
        _hours.current = externalMinBound.time.hours;
        _minutes.current = externalMinBound.time.minutes;
        setSelectedHours(_hours.current);
        setSelectedMinutes(_minutes.current);
      }
      return;
    }

    const minTime = getActiveTimeMin();
    if (!minTime) return;
    if (!isTimeBefore({ hours: _hours.current, minutes: _minutes.current }, minTime)) return;

    _hours.current = minTime.hours;
    _minutes.current = minTime.minutes;
    setSelectedHours(_hours.current);
    setSelectedMinutes(_minutes.current);
  };

  const ensureEndNotBeforeStart = () => {
    if (!multiple) {
      clampSingleToMin();
      return;
    }

    if (isOnlyClock) {
      clampEndTimeToStart();
      return;
    }

    const startDay = getStartDay();
    const endDay = getEndDay();
    if (!startDay || !endDay) return;

    if (
      isEndBeforeStart(
        { ...endDay, hours: isClock ? _endHours.current : 0, minutes: isClock ? _endMinutes.current : 0 },
        { ...startDay, hours: isClock ? _hours.current : 0, minutes: isClock ? _minutes.current : 0 },
        isClock,
      )
    ) {
      _endYear.current = startDay.year;
      _endMonth.current = startDay.month;
      _endDay.current = startDay.day;
      setSelectedEndYear(startDay.year);
      setSelectedEndMonth(startDay.month);
      setSelectedEndDay(startDay.day);

      if (isClock) {
        _endHours.current = _hours.current;
        _endMinutes.current = _minutes.current;
        setSelectedEndHours(_hours.current);
        setSelectedEndMinutes(_minutes.current);
      }
      return;
    }

    clampEndTimeToStart();
  };

  // methods
  const handleClickOutSide = (event: MouseEvent) => {
    const target = event.target as HTMLElement;
    if (target === _beginDate.current) return;
    if (multiple && target === _endDate.current) return;
    if (_harCalendar.current && !_harCalendar.current.contains(target)) closeCalendar();
  };

  const handleKeys = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      closeCalendar();
    }
  };

  const handlePosition = () => {
    const _activeInput = multiple && activeField === "end" ? _endDate.current : _beginDate.current;
    const calendarEl = _harCalendar.current;

    if (!calendarEl || !_activeInput) return;

    const inputRect = _activeInput.getBoundingClientRect();
    const calendarRect = calendarEl.getBoundingClientRect();

    const screenCenterX = window.innerWidth / 2;
    const screenCenterY = window.innerHeight / 2;
    const sx = window.scrollX || document.documentElement.scrollLeft || document.body.scrollLeft;
    const sy = window.scrollY || document.documentElement.scrollTop || document.body.scrollTop;

    // Sol: shortcut-buttons, Sağ: clock (only-clock'ta yan panel yok)
    const shortcutEl = calendarEl.querySelector<HTMLElement>(".shortcut-buttons");
    const clockEl = isOnlyClock ? null : _harClock.current;
    const shortcutRect = shortcutEl?.getBoundingClientRect();
    const clockRect = clockEl?.getBoundingClientRect();

    const leftOverhang = shortcutRect ? Math.max(0, calendarRect.left - shortcutRect.left) : 0;
    const rightOverhang = clockRect ? Math.max(0, clockRect.right - calendarRect.right) : 0;

    const openToLeft = inputRect.left > screenCenterX;
    const openAbove = inputRect.top > screenCenterY;

    // Sol yarı: shortcut sol kenarı input.left'e hizalanır
    // Sağ yarı: saat varsa saatin sağı, yoksa calendar sağı → input.right
    const left = openToLeft
      ? inputRect.right - calendarRect.width - rightOverhang + sx
      : inputRect.left + leftOverhang + sx;

    // Panel inputtan POPUP_GAP kadar uzakta açılır; inputun odak çerçevesi görünür kalır.
    const top =
      (openAbove ? inputRect.top - calendarRect.height - POPUP_GAP : inputRect.top + inputRect.height + POPUP_GAP) + sy;

    const visualWidth = calendarRect.width + leftOverhang + rightOverhang;
    const originLeft = left - leftOverhang;
    const clamped = clampCalendarPosition(
      originLeft,
      top,
      visualWidth,
      calendarRect.height,
      window.innerWidth,
      window.innerHeight,
      sx,
      sy,
    );

    calendarEl.style.visibility = "visible";
    calendarEl.style.opacity = "1";
    calendarEl.style.translate = "0 0";
    calendarEl.style.top = `${clamped.top}px`;
    calendarEl.style.left = `${clamped.left + leftOverhang}px`;
  };

  const handleHeight = () => {
    if (isOnlyClock) return;

    if (_harCalendar.current && _harClock.current) {
      const calendar = _harCalendar.current?.getBoundingClientRect()?.height;
      _harClock.current.style.maxHeight = `${calendar}px`;
    }

    if (_calendarHeader.current && _clockHeader.current) {
      const calendarHeaderH = _calendarHeader.current?.getBoundingClientRect()?.height;
      _clockHeader.current.style.minHeight = `${calendarHeaderH}px`;
    }

    if (_calendarFooter && _clockFooter.current) {
      const calendarFooterH = _calendarFooter.current?.getBoundingClientRect()?.height;
      _clockFooter.current.style.minHeight = `${calendarFooterH}px`;
    }
  };

  const handleOk = (isShutdownOn: boolean = true) => {
    if (isOnlyClock) {
      if (multiple) {
        ensureEndNotBeforeStart();
        setSelectedHours(_hours.current);
        setSelectedMinutes(_minutes.current);
        setSelectedEndHours(_endHours.current);
        setSelectedEndMinutes(_endMinutes.current);

        onChange({
          start: DATE.FormatTime(_hours.current, _minutes.current),
          end: DATE.FormatTime(_endHours.current, _endMinutes.current),
        });
        isShutdownOn && setCalendarIsOpen(false);
        return;
      }

      clampSingleToMin();
      setSelectedHours(_hours.current);
      setSelectedMinutes(_minutes.current);
      onChange(DATE.FormatTime(_hours.current, _minutes.current));
      isShutdownOn && setCalendarIsOpen(false);
      return;
    }

    if (multiple) {
      ensureEndNotBeforeStart();

      setSelectedYear(_year.current);
      setSelectedMonth(_month.current);
      setSelectedDay(_day.current);
      setSelectedHours(_hours.current);
      setSelectedMinutes(_minutes.current);

      setSelectedEndYear(_endYear.current);
      setSelectedEndMonth(_endMonth.current);
      setSelectedEndDay(_endDay.current);
      setSelectedEndHours(_endHours.current);
      setSelectedEndMinutes(_endMinutes.current);

      const startString =
        _day.current !== null
          ? new Date(
              Date.UTC(
                _year.current,
                _month.current,
                _day.current,
                !isClock ? 0 : _hours.current,
                !isClock ? 0 : _minutes.current,
                0,
              ),
            ).toISOString()
          : "";

      const endString =
        _endDay.current !== null
          ? new Date(
              Date.UTC(
                _endYear.current,
                _endMonth.current,
                _endDay.current,
                !isClock ? 0 : _endHours.current,
                !isClock ? 0 : _endMinutes.current,
                0,
              ),
            ).toISOString()
          : "";

      onChange({ start: startString, end: endString });
      isShutdownOn && setCalendarIsOpen(false);
      return;
    }

    if (_day.current === null) return;

    clampSingleToMin();

    setSelectedYear(_year.current);
    setSelectedMonth(_month.current);
    setSelectedDay(_day.current);
    setSelectedHours(_hours.current);
    setSelectedMinutes(_minutes.current);

    const inputDate = new Date(
      Date.UTC(
        _year.current,
        _month.current,
        _day.current,
        !isClock ? 0 : _hours.current,
        !isClock ? 0 : _minutes.current,
        0,
      ),
    );

    onChange(inputDate.toISOString());
    isShutdownOn && setCalendarIsOpen(false);
  };

  const applyShortcut = (
    type: "today" | "yesterday" | "last7days" | "last30days" | "thisWeek" | "thisMonth" | "lastMonth" | "thisYear",
  ) => {
    const now = new Date();
    let start = new Date(now);
    let end = new Date(now);

    switch (type) {
      case "today":
        break;
      case "yesterday":
        start.setDate(start.getDate() - 1);
        end.setDate(end.getDate() - 1);
        break;
      case "last7days":
        start.setDate(start.getDate() - 6);
        break;
      case "last30days":
        start.setDate(start.getDate() - 29);
        break;
      case "thisWeek": {
        // Pazar gününü 7 kabul ederek Pazartesiyi haftanın 1. günü yapıyoruz.
        const currentDay = now.getDay() === 0 ? 7 : now.getDay();
        // Pazartesi'ye gitmek için kaç gün geri çıkılacağını hesapla.
        start.setDate(now.getDate() - (currentDay - 1));
        // Pazar'a gitmek için kaç gün ileri gidileceğini hesapla.
        end.setDate(now.getDate() + (7 - currentDay));
        break;
      }
      case "thisMonth":
        start = new Date(now.getFullYear(), now.getMonth(), 1);
        end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        break;
      case "lastMonth":
        start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        end = new Date(now.getFullYear(), now.getMonth(), 0);
        break;
      case "thisYear":
        start = new Date(now.getFullYear(), 0, 1);
        end = new Date(now.getFullYear(), 11, 31);
        break;
    }

    // Start Tarihi Güncellemesi.
    _year.current = start.getFullYear();
    _month.current = start.getMonth();
    _day.current = start.getDate();
    _hours.current = isClock ? start.getHours() : 0;
    _minutes.current = isClock ? start.getMinutes() : 0;

    setSelectedYear(_year.current);
    setSelectedMonth(_month.current);
    setSelectedDay(_day.current);
    setSelectedHours(_hours.current);
    setSelectedMinutes(_minutes.current);

    const startString = new Date(
      Date.UTC(
        _year.current,
        _month.current,
        _day.current,
        !isClock ? 0 : _hours.current,
        !isClock ? 0 : _minutes.current,
        0,
      ),
    ).toISOString();

    if (multiple) {
      // End Tarihi Güncellemesi.
      _endYear.current = end.getFullYear();
      _endMonth.current = end.getMonth();
      _endDay.current = end.getDate();
      _endHours.current = isClock ? end.getHours() : 0;
      _endMinutes.current = isClock ? end.getMinutes() : 0;

      setSelectedEndYear(_endYear.current);
      setSelectedEndMonth(_endMonth.current);
      setSelectedEndDay(_endDay.current);
      setSelectedEndHours(_endHours.current);
      setSelectedEndMinutes(_endMinutes.current);

      const endString = new Date(
        Date.UTC(
          _endYear.current,
          _endMonth.current,
          _endDay.current,
          !isClock ? 0 : _endHours.current,
          !isClock ? 0 : _endMinutes.current,
          0,
        ),
      ).toISOString();

      onChange({ start: startString, end: endString });

      // Takvim görünümünü başlangıç tarihine çek.
      setViewYear(_year.current);
      setViewMonth(_month.current);
    } else {
      clampSingleToMin();
      const clampedStart = new Date(
        Date.UTC(
          _year.current,
          _month.current,
          _day.current!,
          !isClock ? 0 : _hours.current,
          !isClock ? 0 : _minutes.current,
          0,
        ),
      ).toISOString();
      onChange(clampedStart);

      // Takvim görünümünü başlangıç tarihine çek.
      setViewYear(_year.current);
      setViewMonth(_month.current);
    }

    setDateChanged((prev) => !prev);
  };

  const setNowButton = () => {
    const now = new Date();

    if (isOnlyClock) {
      if (multiple) {
        if (isEndActive) {
          _endHours.current = now.getHours();
          _endMinutes.current = now.getMinutes();
          setSelectedEndHours(now.getHours());
          setSelectedEndMinutes(now.getMinutes());
          clampEndTimeToStart();
        } else {
          _hours.current = now.getHours();
          _minutes.current = now.getMinutes();
          setSelectedHours(now.getHours());
          setSelectedMinutes(now.getMinutes());
          ensureEndNotBeforeStart();
        }

        setTimeChanged((prev) => !prev);
        setCalendarIsOpen(false);
        onChange({
          start: DATE.FormatTime(_hours.current, _minutes.current),
          end: DATE.FormatTime(_endHours.current, _endMinutes.current),
        });
        return;
      }

      _hours.current = now.getHours();
      _minutes.current = now.getMinutes();
      clampSingleToMin();
      setSelectedHours(_hours.current);
      setSelectedMinutes(_minutes.current);
      setTimeChanged((prev) => !prev);
      setCalendarIsOpen(false);
      onChange(DATE.FormatTime(_hours.current, _minutes.current));
      return;
    }

    if (multiple) {
      if (isEndActive) {
        _endYear.current = now.getFullYear();
        _endMonth.current = now.getMonth();
        _endDay.current = now.getDate();
        _endHours.current = now.getHours();
        _endMinutes.current = now.getMinutes();

        setSelectedEndYear(now.getFullYear());
        setSelectedEndMonth(now.getMonth());
        setSelectedEndDay(now.getDate());
        setSelectedEndHours(now.getHours());
        setSelectedEndMinutes(now.getMinutes());
        ensureEndNotBeforeStart();
      } else {
        _year.current = now.getFullYear();
        _month.current = now.getMonth();
        _day.current = now.getDate();
        _hours.current = now.getHours();
        _minutes.current = now.getMinutes();

        setSelectedYear(now.getFullYear());
        setSelectedMonth(now.getMonth());
        setSelectedDay(now.getDate());
        setSelectedHours(now.getHours());
        setSelectedMinutes(now.getMinutes());
        ensureEndNotBeforeStart();
      }

      setViewYear(now.getFullYear());
      setViewMonth(now.getMonth());
      setCalendarIsOpen(false);

      const startInputDate =
        _day.current !== null
          ? new Date(
              Date.UTC(
                _year.current,
                _month.current,
                _day.current,
                !isClock ? 0 : _hours.current,
                !isClock ? 0 : _minutes.current,
                0,
              ),
            ).toISOString()
          : "";

      const endInputDate =
        _endDay.current !== null
          ? new Date(
              Date.UTC(
                _endYear.current,
                _endMonth.current,
                _endDay.current,
                !isClock ? 0 : _endHours.current,
                !isClock ? 0 : _endMinutes.current,
                0,
              ),
            ).toISOString()
          : "";

      onChange({ start: startInputDate, end: endInputDate });
      return;
    }

    _year.current = now.getFullYear();
    _month.current = now.getMonth();
    _day.current = now.getDate();
    _hours.current = now.getHours();
    _minutes.current = now.getMinutes();
    clampSingleToMin();

    setSelectedYear(_year.current);
    setSelectedMonth(_month.current);
    setSelectedDay(_day.current);
    setSelectedHours(_hours.current);
    setSelectedMinutes(_minutes.current);

    setViewYear(_year.current);
    setViewMonth(_month.current);
    setCalendarIsOpen(false);

    const inputDate = new Date(
      Date.UTC(
        _year.current,
        _month.current,
        _day.current!,
        !isClock ? 0 : _hours.current,
        !isClock ? 0 : _minutes.current,
        0,
      ),
    );

    onChange(inputDate.toISOString());
  };

  const setClearButton = () => {
    const now = new Date();

    _year.current = now.getFullYear();
    _month.current = now.getMonth();
    _day.current = null;
    _hours.current = 0;
    _minutes.current = 0;

    _endYear.current = now.getFullYear();
    _endMonth.current = now.getMonth();
    _endDay.current = null;
    _endHours.current = 0;
    _endMinutes.current = 0;

    setSelectedYear(now.getFullYear());
    setSelectedMonth(now.getMonth());
    setSelectedDay(null);
    setSelectedHours(0);
    setSelectedMinutes(0);

    setSelectedEndYear(now.getFullYear());
    setSelectedEndMonth(now.getMonth());
    setSelectedEndDay(null);
    setSelectedEndHours(0);
    setSelectedEndMinutes(0);

    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setActiveField("start");
    setDateChanged((prev) => !prev);
    setTimeChanged((prev) => !prev);
    setCalendarIsOpen(false);

    if (isOnlyClock) {
      if (multiple) {
        onChange({ start: "", end: "" });
        return;
      }

      onChange("");
      return;
    }

    if (multiple) {
      onChange({ start: "", end: "" });
      return;
    }

    onChange("");
  };

  // Tarayıcı yılın her hanesinde ara değer üretir (0002, 0020, 0202, 2025). Date.UTC 0-99 arasını
  // 1900'lere kaydırdığından yarım yıl dışarı bildirilmez, taslak olarak input'ta tutulur.
  const holdIncompleteYear = (val: string, field: "start" | "end"): boolean => {
    const incomplete = !isOnlyClock && isIncompleteYear(val);

    setDraft(incomplete ? { field, value: val } : null);
    return incomplete;
  };

  const handleNativeChange = (val: string, field: "start" | "end") => {
    if (!multiple) return;
    if (!val) return;
    if (holdIncompleteYear(val, field)) return;

    if (isOnlyClock) {
      const [hours, minutes] = val.split(":").map(Number);
      const hoursRef = field === "end" ? _endHours : _hours;
      const minutesRef = field === "end" ? _endMinutes : _minutes;
      const setHoursState = field === "end" ? setSelectedEndHours : setSelectedHours;
      const setMinutesState = field === "end" ? setSelectedEndMinutes : setSelectedMinutes;

      hoursRef.current = Number.isFinite(hours) ? hours : 0;
      minutesRef.current = Number.isFinite(minutes) ? minutes : 0;
      setHoursState(hoursRef.current);
      setMinutesState(minutesRef.current);
      ensureEndNotBeforeStart();
      setTimeChanged((prev) => !prev);

      onChange({
        start: DATE.FormatTime(_hours.current, _minutes.current),
        end: DATE.FormatTime(_endHours.current, _endMinutes.current),
      });
      return;
    }

    const [date, time] = val.split("T");
    const [year, month, day] = date.split("-").map(Number);
    const hours = time ? time.split(".")[0].split(":").map(Number)[0] : 0;
    const minutes = time ? time.split(".")[0].split(":").map(Number)[1] : 0;

    const yearRef = field === "end" ? _endYear : _year;
    const monthRef = field === "end" ? _endMonth : _month;
    const dayRef = field === "end" ? _endDay : _day;
    const hoursRef = field === "end" ? _endHours : _hours;
    const minutesRef = field === "end" ? _endMinutes : _minutes;
    const setYear = field === "end" ? setSelectedEndYear : setSelectedYear;
    const setMonth = field === "end" ? setSelectedEndMonth : setSelectedMonth;

    yearRef.current = year;
    monthRef.current = month - 1;
    dayRef.current = day;

    if (hours || minutes) {
      hoursRef.current = hours;
      minutesRef.current = minutes;
    }

    setYear(yearRef.current);
    setMonth(monthRef.current);
    ensureEndNotBeforeStart();

    setViewYear(yearRef.current);
    setViewMonth(monthRef.current);

    setDateChanged((prev) => !prev);
    setTimeChanged((prev) => !prev);

    const startInputDate =
      _day.current !== null
        ? new Date(
            Date.UTC(
              _year.current,
              _month.current,
              _day.current,
              !isClock ? 0 : _hours.current,
              !isClock ? 0 : _minutes.current,
              0,
            ),
          ).toISOString()
        : "";

    const endInputDate =
      _endDay.current !== null
        ? new Date(
            Date.UTC(
              _endYear.current,
              _endMonth.current,
              _endDay.current,
              !isClock ? 0 : _endHours.current,
              !isClock ? 0 : _endMinutes.current,
              0,
            ),
          ).toISOString()
        : "";

    onChange({ start: startInputDate, end: endInputDate });
  };

  const okayButton = () => {
    return (
      <Button variant="filled" color="primary" size="sm" onClick={() => handleOk()}>
        {t("DatePicker.Button.Okay")}
      </Button>
    );
  };

  const openCustomCalendar = (field?: "start" | "end") => {
    if (useNativePicker || attributes.disabled) return;
    if (field) setActiveField(field);
    setCalendarIsOpen(true);
  };

  const handleInputClick = (event: React.MouseEvent<HTMLInputElement>, field?: "start" | "end") => {
    if (useNativePicker) {
      if (field) setActiveField(field);
      return;
    }

    event.preventDefault();
    openCustomCalendar(field);
  };

  const closeCalendar = () => {
    if (multiple) {
      const startParsed = value?.start ? DATE.Parse(String(value.start), isClock, isOnlyClock) : null;
      const endParsed = value?.end ? DATE.Parse(String(value.end), isClock, isOnlyClock) : null;

      _year.current = startParsed ? startParsed.year : selectedYear;
      _month.current = startParsed ? startParsed.month - 1 : selectedMonth;
      _day.current = startParsed ? startParsed.day : selectedDay;
      _hours.current = startParsed ? startParsed.hours : selectedHours;
      _minutes.current = startParsed ? startParsed.minutes : selectedMinutes;

      _endYear.current = endParsed ? endParsed.year : selectedEndYear;
      _endMonth.current = endParsed ? endParsed.month - 1 : selectedEndMonth;
      _endDay.current = endParsed ? endParsed.day : selectedEndDay;
      _endHours.current = endParsed ? endParsed.hours : selectedEndHours;
      _endMinutes.current = endParsed ? endParsed.minutes : selectedEndMinutes;

      setCalendarIsOpen(false);
      return;
    }

    const parsed = value ? DATE.Parse(String(value), isClock, isOnlyClock) : null;

    _year.current = parsed ? parsed.year : selectedYear;
    _month.current = parsed ? parsed.month - 1 : selectedMonth;
    _day.current = parsed ? parsed.day : selectedDay;
    _hours.current = parsed ? parsed.hours : selectedHours;
    _minutes.current = parsed ? parsed.minutes : selectedMinutes;

    setCalendarIsOpen(false);
  };

  // useEffects
  useEffect(() => {
    const media = window.matchMedia(NATIVE_DATE_PICKER_QUERY);
    const sync = () => {
      const next = shouldUseNativeDatePicker(navigator.userAgent, media.matches);
      setUseNativePicker(next);
      if (next) setCalendarIsOpen(false);
    };

    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (calendarIsOpen) {
      setTimeout(() => {
        handleHeight();
        handlePosition();
      }, 0);

      if (isOnlyClock) {
        document.addEventListener("click", handleClickOutSide);
        document.addEventListener("keydown", handleKeys);

        return () => {
          document.removeEventListener("click", handleClickOutSide);
          document.removeEventListener("keydown", handleKeys);
        };
      }

      const days = [];
      const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
      const lastDayOfMonth = new Date(viewYear, viewMonth + 1, 0);
      const startingDay = firstDayOfMonth.getDay() === 0 ? 7 : firstDayOfMonth.getDay();
      const endingDay = lastDayOfMonth.getDay() === 0 ? 7 : lastDayOfMonth.getDay();

      for (let i = 1; i < startingDay; i++) {
        days.push(<span key={`prev-${i}`} className="empty-day"></span>);
      }

      const minDayForDisable = getMinDayForDisable();
      const today = new Date();

      for (let i = firstDayOfMonth.getDate(); i <= lastDayOfMonth.getDate(); i++) {
        let dayClassName = "";
        const cellDay: CalendarDay = { year: viewYear, month: viewMonth, day: i };

        // Hücrenin tarihi takvimin gezinme (view) yılı ve ayına göre hesaplanır
        const cellDate = Date.UTC(viewYear, viewMonth, i);
        const isDayDisabled = minDayForDisable !== null && isDayBefore(cellDay, minDayForDisable);

        if (multiple) {
          const hasStart = _day.current !== null;
          const hasEnd = _endDay.current !== null;

          const startDate = hasStart ? Date.UTC(_year.current, _month.current, _day.current!) : null;
          const endDate = hasEnd ? Date.UTC(_endYear.current, _endMonth.current, _endDay.current!) : null;

          const isStartDay = startDate !== null && cellDate === startDate;
          const isEndDay = endDate !== null && cellDate === endDate;

          let isInRange = false;
          if (startDate !== null && endDate !== null) {
            const minDate = Math.min(startDate, endDate);
            const maxDate = Math.max(startDate, endDate);
            isInRange = cellDate > minDate && cellDate < maxDate;
          }

          if (isDayDisabled) {
            dayClassName = "disabled-day";
          } else if (isStartDay || isEndDay) {
            dayClassName = "selection-day";
            // Figma Range Start / End: aralık varsa seçili günün yarım bağlantı yüzeyi
            if (startDate !== null && endDate !== null && startDate !== endDate) {
              const isFirst = cellDate === Math.min(startDate, endDate);
              dayClassName += isFirst ? " range-start" : " range-end";
            }
          } else if (isInRange) {
            dayClassName = "in-range-day";
          }
        } else {
          const isSelected =
            _day.current !== null && viewYear === _year.current && viewMonth === _month.current && i === _day.current;

          if (isDayDisabled) {
            dayClassName = "disabled-day";
          } else {
            dayClassName = isSelected ? "selection-day" : "";
          }
        }

        const isToday = viewYear === today.getFullYear() && viewMonth === today.getMonth() && i === today.getDate();
        const isSelectedDay = dayClassName.includes("selection-day");
        if (isToday) dayClassName += " today-day";

        days.push(
          <button
            type="button"
            key={`current-${i}`}
            className={dayClassName.trim() || undefined}
            disabled={isDayDisabled}
            aria-pressed={isSelectedDay}
            aria-current={isToday ? "date" : undefined}
            onClick={(event) => {
              event.preventDefault();
              if (isDayDisabled) return;

              if (multiple && activeField === "end") {
                _endYear.current = viewYear;
                _endMonth.current = viewMonth;
                _endDay.current = i;
                setSelectedEndYear(viewYear);
                setSelectedEndMonth(viewMonth);
                setSelectedEndDay(i);
                clampEndTimeToStart();
              } else {
                _year.current = viewYear;
                _month.current = viewMonth;
                _day.current = i;
                setSelectedYear(viewYear);
                setSelectedMonth(viewMonth);
                setSelectedDay(i);
                ensureEndNotBeforeStart();
              }

              setDateChanged(!dateChanged);

              if (multiple) {
                if (activeField !== "end") {
                  setActiveField("end");
                  handleOk(false);
                } else {
                  handleOk(!isClock);
                }

                return;
              }

              handleOk(false);
            }}
          >
            <span>{i}</span>
          </button>,
        );
      }

      for (let i = endingDay; i < 7; i++) {
        days.push(<span key={`next-${i}`} className="empty-day"></span>);
      }

      setCalendarDays(days);

      document.addEventListener("click", handleClickOutSide);
      document.addEventListener("keydown", handleKeys);
    }

    return () => {
      document.removeEventListener("click", handleClickOutSide);
      document.removeEventListener("keydown", handleKeys);
    };
  }, [dateChanged, calendarIsOpen, activeField, viewYear, viewMonth, minRaw]);

  useEffect(() => {
    const timeMin = getActiveTimeMin();

    const generateList = (
      count: number,
      current: number,
      setFunc: React.Dispatch<React.SetStateAction<React.ReactNode>>,
      kind: "hours" | "minutes",
    ) => {
      const items = Array.from({ length: count }, (_, i) => {
        if (count === 60 && config?.step?.minutes && i % config.step.minutes !== 0) return;

        const isDisabled =
          kind === "hours"
            ? shouldDisableEndHour(i, timeMin)
            : shouldDisableEndMinute(i, activeHoursRef.current, timeMin);

        const classNames = [current === i ? "selection-time" : "", isDisabled ? "disabled-time" : ""]
          .filter(Boolean)
          .join(" ");

        return (
          <li
            ref={(element) => {
              if (!element) return;
              count === 24 ? (_hoursLiElements.current[i] = element) : (_minutesLiElements.current[i] = element);
            }}
            key={i}
            className={classNames || undefined}
            aria-disabled={isDisabled || undefined}
            onClick={() => {
              if (isDisabled) return;

              if (count === 24) {
                setTimeChanged((prev) => !prev);
                activeHoursRef.current = i;
                setActiveSelectedHours(i);
                if (isEndActive) clampEndTimeToStart();
                else if (!multiple) clampSingleToMin();
              } else {
                setTimeChanged((prev) => !prev);
                activeMinutesRef.current = i;
                setActiveSelectedMinutes(i);
              }

              handleOk(false);
            }}
          >
            <span>
              <span>{i.toString().padStart(2, "0")}</span>
            </span>
          </li>
        );
      });

      setFunc(items);
    };

    generateList(24, activeHoursRef.current, setHours, "hours");
    generateList(60, activeMinutesRef.current, setMinutes, "minutes");

    if (!isClock) return;
    if (calendarIsOpen) handleHeight();

    const hourLiElement = _hoursLiElements.current[activeHoursRef.current];
    const minuteLiElement = _minutesLiElements.current[activeMinutesRef.current];

    if (hourLiElement) {
      _hoursListElement.current?.scrollTo({
        top: hourLiElement.offsetTop - _hoursListElement.current.offsetTop - CLOCK_FADE,
        behavior: "smooth",
      });
    }

    if (minuteLiElement) {
      _minutesListElement.current?.scrollTo({
        top: minuteLiElement.offsetTop - _minutesListElement.current.offsetTop - CLOCK_FADE,
        behavior: "smooth",
      });
    }
  }, [timeChanged, calendarIsOpen, isClock, config?.step?.minutes, activeField, dateChanged, minRaw]);

  useEffect(() => {
    if (multiple || !minRaw || !value) return;

    const current = DATE.Parse(String(value), isClock, isOnlyClock);
    const minParsed = DATE.Parse(minRaw, isClock, isOnlyClock);

    if (isOnlyClock) {
      if (
        !isTimeBefore(
          { hours: current.hours, minutes: current.minutes },
          { hours: minParsed.hours, minutes: minParsed.minutes },
        )
      ) {
        return;
      }

      onChange(DATE.FormatTime(minParsed.hours, minParsed.minutes));
      return;
    }

    if (
      !Number.isFinite(current.year) ||
      !Number.isFinite(current.month) ||
      !Number.isFinite(current.day) ||
      !Number.isFinite(minParsed.year) ||
      !Number.isFinite(minParsed.month) ||
      !Number.isFinite(minParsed.day)
    ) {
      return;
    }

    const currentBound = {
      year: current.year,
      month: current.month - 1,
      day: current.day,
      hours: isClock ? current.hours : 0,
      minutes: isClock ? current.minutes : 0,
    };
    const minBound = {
      year: minParsed.year,
      month: minParsed.month - 1,
      day: minParsed.day,
      hours: isClock ? minParsed.hours : 0,
      minutes: isClock ? minParsed.minutes : 0,
    };

    if (!isEndBeforeStart(currentBound, minBound, isClock)) return;

    onChange(
      new Date(
        Date.UTC(minBound.year, minBound.month, minBound.day, minBound.hours, minBound.minutes, 0),
      ).toISOString(),
    );
  }, [minRaw, value, multiple, isClock, isOnlyClock]);

  useEffect(() => {
    if (isNaN(viewYear)) return;

    const yearsList: Option[] = [];

    for (let i = viewYear - 20; i <= viewYear; i++) {
      yearsList.push({ value: i, text: `${i}` });
    }

    for (let i = viewYear + 1; i <= viewYear + 20; i++) {
      yearsList.push({ value: i, text: `${i}` });
    }

    setYears(yearsList);
  }, [viewYear]);

  // activeField değiştiğinde veya takvim açıldığında görünümü ilgili alanın tarihine senkronize et
  useEffect(() => {
    const currentYear = isEndActive ? _endYear.current : _year.current;
    const currentMonth = isEndActive ? _endMonth.current : _month.current;

    setViewYear(currentYear);
    setViewMonth(currentMonth);
    setDateChanged((prev) => !prev);
  }, [activeField, calendarIsOpen]);

  const withNativeDisplay = (raw: string, input: React.ReactNode) => {
    if (!useNativePicker) return input;

    const formatted = DATE.FormatDisplay(raw, isClock, isOnlyClock);
    const empty = !formatted;

    return (
      <div className="native-field">
        <span className={empty ? "native-display placeholder" : "native-display"}>
          {formatted || DATE.DisplayPlaceholder(isClock, isOnlyClock)}
        </span>
        {input}
      </div>
    );
  };

  const startRaw = String((multiple ? value?.start : value) ?? "");
  const endRaw = String((multiple ? value?.end : "") ?? "");
  const startInputValue = draft?.field === "start" ? draft.value : DATE.ParseValue(startRaw, isClock, isOnlyClock);
  const endInputValue = draft?.field === "end" ? draft.value : DATE.ParseValue(endRaw, isClock, isOnlyClock);

  return (
    <div
      ref={_datePicker}
      className={[
        "har-date-picker",
        !Utils.IsNullOrEmpty(validation?.text) ? "invalid" : "",
        useNativePicker ? "native-picker" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {attributes.placeholder && attributes.placeholder.length > 0 && (
        <label ref={_placeholder}>
          {validation ? "* " : ""}
          {attributes.placeholder}
        </label>
      )}

      <div
        className="container"
        style={{
          clipPath: `polygon(
                            -15px 0,
                            10px -5px,
                            10px 5px,
                            calc(${_placeholder.current?.getBoundingClientRect().width}px + 7px) 5px,
                            calc(${_placeholder.current?.getBoundingClientRect().width}px + 7px) -5px,
                            100% -70px,
                            calc(100% + 5px) calc(100% + 5px),
                            -5px calc(100% + 5px)
                          )`,
        }}
      >
        {multiple ? (
          <div className={_inputsFieldClassNames.join(" ")} style={attributes.style}>
            <Flex flexDirection={direction || "row"} alignItems="center" width="100%" gap="var(--space-8)">
              {withNativeDisplay(
                startRaw,
                <Input
                  ref={_beginDate}
                  variant="borderless"
                  color={color}
                  disabled={attributes.disabled}
                  style={{ padding: 0 }}
                  value={startInputValue}
                  type={isOnlyClock ? "time" : isClock ? "datetime-local" : "date"}
                  size={size}
                  onKeyDown={(event) => {
                    if (event.code === "Space") event.preventDefault();
                    else if (event.code === "Enter" && !draft) handleOk();
                  }}
                  onChange={(event) => {
                    if (attributes.disabled) return;

                    (() => {
                      if (!useNativePicker && !calendarIsOpen) setCalendarIsOpen(true);
                      setActiveField("start");
                      handleNativeChange(event.target.value, "start");
                    })();
                  }}
                  onBlur={() => setDraft(null)}
                  onClick={(event) => handleInputClick(event, "start")}
                  autoComplete="off"
                />,
              )}

              {direction === "row" && <Icon icon="ArrowRight" size={16} />}

              {withNativeDisplay(
                endRaw,
                <Input
                  ref={_endDate}
                  variant="borderless"
                  color={color}
                  disabled={attributes.disabled}
                  style={{ padding: 0 }}
                  value={endInputValue}
                  type={isOnlyClock ? "time" : isClock ? "datetime-local" : "date"}
                  size={size}
                  min={startRaw ? DATE.ParseValue(startRaw, isClock, isOnlyClock) : undefined}
                  onKeyDown={(event) => {
                    if (event.code === "Space") event.preventDefault();
                    else if (event.code === "Enter" && !draft) handleOk();
                  }}
                  onChange={(event) => {
                    if (attributes.disabled) return;

                    (() => {
                      if (!useNativePicker && !calendarIsOpen) setCalendarIsOpen(true);
                      setActiveField("end");
                      handleNativeChange(event.target.value, "end");
                    })();
                  }}
                  onBlur={() => setDraft(null)}
                  onClick={(event) => handleInputClick(event, "end")}
                  autoComplete="off"
                />,
              )}
            </Flex>
          </div>
        ) : (
          withNativeDisplay(
            startRaw,
            <Input
              ref={_beginDate}
              variant={variant}
              color={!Utils.IsNullOrEmpty(validation?.text) ? "red" : color}
              {...attributes}
              min={minRaw ? DATE.ParseValue(minRaw, isClock, isOnlyClock) : undefined}
              value={startInputValue}
              type={isOnlyClock ? "time" : isClock ? "datetime-local" : "date"}
              size={size}
              onKeyDown={(event) => {
                if (event.code === "Space") event.preventDefault();
                else if (event.code === "Enter" && !draft) handleOk();
              }}
              onChange={(event) => {
                if (attributes.disabled) return;
                (() => {
                  if (!useNativePicker && !calendarIsOpen) setCalendarIsOpen(true);
                  const val = event.target.value;
                  if (!val) return;
                  if (holdIncompleteYear(val, "start")) return;

                  if (isOnlyClock) {
                    const [hours, minutes] = val.split(":").map(Number);
                    _hours.current = Number.isFinite(hours) ? hours : 0;
                    _minutes.current = Number.isFinite(minutes) ? minutes : 0;
                    clampSingleToMin();
                    setSelectedHours(_hours.current);
                    setSelectedMinutes(_minutes.current);
                    setTimeChanged((prev) => !prev);
                    onChange(DATE.FormatTime(_hours.current, _minutes.current));
                    return;
                  }

                  const [date, time] = val.split("T");
                  const [year, month, day] = date.split("-").map(Number);
                  const hours = time ? time.split(".")[0].split(":").map(Number)[0] : 0;
                  const minutes = time ? time.split(".")[0].split(":").map(Number)[1] : 0;

                  _year.current = year;
                  _month.current = month - 1;
                  _day.current = day;

                  if (hours || minutes) {
                    _hours.current = hours;
                    _minutes.current = minutes;
                  }

                  clampSingleToMin();
                  setSelectedYear(_year.current);
                  setSelectedMonth(_month.current);
                  setSelectedDay(_day.current);
                  setSelectedHours(_hours.current);
                  setSelectedMinutes(_minutes.current);
                  setViewYear(_year.current);
                  setViewMonth(_month.current);
                  setDateChanged((prev) => !prev);
                  setTimeChanged((prev) => !prev);
                  onChange(
                    new Date(
                      Date.UTC(
                        _year.current,
                        _month.current,
                        _day.current!,
                        !isClock ? 0 : _hours.current,
                        !isClock ? 0 : _minutes.current,
                        0,
                      ),
                    ).toISOString(),
                  );
                })();
              }}
              onBlur={(event) => {
                setDraft(null);
                attributes.onBlur?.(event);
              }}
              onClick={(event) => handleInputClick(event)}
              autoComplete="off"
            >
              {/* Figma Date field: trailing takvim ikonu dekoratiftir, alanın kendisi popup'ı açar */}
              <Input.Icon position="end" aria-hidden>
                <Icon icon={isOnlyClock ? "Clock" : "Calendar"} size={20} />
              </Input.Icon>
            </Input>,
          )
        )}
      </div>

      {validation?.text ? <div className="har-validation-text">{validation.text}</div> : null}

      {calendarIsOpen &&
        !useNativePicker &&
        ReactDOM.createPortal(
          <div ref={_harCalendar} className={`har-date-calendar${isOnlyClock ? " only-clock" : ""}`}>
            {!isOnlyClock && (
              <>
                {config?.isShortcutButtons !== false && (
                  <div className="shortcut-buttons">
                    <Flex flexDirection="column" justifyContent="space-between" alignItems="flex-start">
                      <Button variant="borderless" color="gray" onClick={() => applyShortcut("today")}>
                        {t("DatePicker.Shortcuts.Today") || "Bugün"}
                      </Button>
                      <Button variant="borderless" color="gray" onClick={() => applyShortcut("yesterday")}>
                        {t("DatePicker.Shortcuts.Yesterday") || "Dün"}
                      </Button>

                      {/* Aşağıdaki butonlar sadece Multiple (Tarih Aralığı) seçiliyken gösterilir */}
                      {multiple && (
                        <>
                          <Button variant="borderless" color="gray" onClick={() => applyShortcut("last7days")}>
                            {t("DatePicker.Shortcuts.Last7Days") || "Son 7 Gün"}
                          </Button>
                          <Button variant="borderless" color="gray" onClick={() => applyShortcut("last30days")}>
                            {t("DatePicker.Shortcuts.Last30Days") || "Son 30 Gün"}
                          </Button>
                          <Button variant="borderless" color="gray" onClick={() => applyShortcut("thisWeek")}>
                            {t("DatePicker.Shortcuts.ThisWeek") || "Bu Hafta"}
                          </Button>
                          <Button variant="borderless" color="gray" onClick={() => applyShortcut("thisMonth")}>
                            {t("DatePicker.Shortcuts.ThisMonth") || "Bu Ay"}
                          </Button>
                          <Button variant="borderless" color="gray" onClick={() => applyShortcut("lastMonth")}>
                            {t("DatePicker.Shortcuts.LastMonth") || "Geçen Ay"}
                          </Button>
                          <Button variant="borderless" color="gray" onClick={() => applyShortcut("thisYear")}>
                            {t("DatePicker.Shortcuts.ThisYear") || "Bu Yıl"}
                          </Button>
                        </>
                      )}
                    </Flex>
                  </div>
                )}

                <div ref={_calendarHeader} className="header">
                  <div className="select-field">
                    <div className="prev">
                      {/* Önceki Yıl */}
                      <button
                        type="button"
                        aria-label={t("DatePicker.PrevYear")}
                        onClick={() => {
                          setViewYear((prev) => prev - 1);
                          setDateChanged((prev) => !prev);
                        }}
                      >
                        <Icon icon="CaretDoubleLeft" size={16} fill="currentColor" />
                      </button>

                      {/* Önceki Ay */}
                      <button
                        type="button"
                        aria-label={t("DatePicker.PrevMonth")}
                        onClick={() => {
                          if (viewMonth <= 0) {
                            setViewYear((prev) => prev - 1);
                            setViewMonth(11);
                          } else {
                            setViewMonth((prev) => prev - 1);
                          }
                          setDateChanged((prev) => !prev);
                        }}
                      >
                        <Icon icon="CaretLeft" size={16} fill="currentColor" />
                      </button>
                    </div>

                    <div className="selects" aria-live="polite">
                      <div>
                        <span>{months.find((month) => month.value === viewMonth)?.text}</span>
                      </div>
                      <div>
                        <span>{years.find((year) => year.value === viewYear)?.text}</span>
                      </div>
                    </div>

                    <div className="next">
                      {/* Sonraki Ay */}
                      <button
                        type="button"
                        aria-label={t("DatePicker.NextMonth")}
                        onClick={() => {
                          if (viewMonth >= 11) {
                            setViewYear((prev) => prev + 1);
                            setViewMonth(0);
                          } else {
                            setViewMonth((prev) => prev + 1);
                          }
                          setDateChanged((prev) => !prev);
                        }}
                      >
                        <Icon icon="CaretRight" size={16} fill="currentColor" />
                      </button>

                      {/* Sonraki Yıl */}
                      <button
                        type="button"
                        aria-label={t("DatePicker.NextYear")}
                        onClick={() => {
                          setViewYear((prev) => prev + 1);
                          setDateChanged((prev) => !prev);
                        }}
                      >
                        <Icon icon="CaretDoubleRight" size={16} fill="currentColor" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="content">
                  {!isNaN(viewMonth) && !isNaN(viewYear) ? (
                    <div className="calendar">
                      <div className="weekdays">
                        {weekdays.map((weekday, index) => (
                          <span key={index}>{weekday}</span>
                        ))}
                      </div>
                      <div className="days">{calendarDays}</div>
                    </div>
                  ) : (
                    <Alert status="warning">{t("DatePicker.Alert.1.Text")}</Alert>
                  )}
                </div>

                {config?.isFooterButton !== false && (
                  <div ref={_calendarFooter} className="footer">
                    <Flex flexDirection="row" alignItems="center">
                      <Button variant="borderless" color="red" size="sm" onClick={() => setClearButton()}>
                        {t("DatePicker.Button.Clear")}
                      </Button>
                    </Flex>

                    <div>{!isClock && okayButton()}</div>
                  </div>
                )}
              </>
            )}

            {isClock && (
              <div ref={_harClock} className="clock">
                <div ref={_clockHeader} className="header">
                  {activeHoursRef.current.toString().padStart(2, "0")}
                  {" : "}
                  {activeMinutesRef.current.toString().padStart(2, "0")}
                </div>

                <div className="content">
                  <ul ref={_hoursListElement}>{hours}</ul>
                  <ul ref={_minutesListElement}>{minutes}</ul>
                </div>

                <div ref={_clockFooter} className="footer">
                  {isOnlyClock && config?.isFooterButton !== false ? (
                    <Flex flexDirection="row" alignItems="center" justifyContent="space-between" gap="var(--space-4)">
                      <Tooltip text={t("DatePicker.Button.Clear")}>
                        <Button
                          variant="borderless"
                          color="red"
                          shape="square"
                          size="sm"
                          icon={{
                            element: <Icon icon="Trash-Fill" fill="currentColor" size={14} />,
                          }}
                          onClick={() => setClearButton()}
                        />
                      </Tooltip>

                      <Tooltip text={t("DatePicker.Button.Now")}>
                        <Button
                          variant="borderless"
                          shape="square"
                          size="sm"
                          icon={{
                            element: <Icon icon="Clock" size={14} />,
                          }}
                          onClick={() => setNowButton()}
                        />
                      </Tooltip>

                      <Tooltip text={t("DatePicker.Button.Okay")}>
                        <Button
                          variant="borderless"
                          color="green"
                          shape="square"
                          size="sm"
                          icon={{
                            element: <Icon icon="CheckAll" fill="currentColor" size={14} />,
                          }}
                          onClick={() => handleOk()}
                        />
                      </Tooltip>
                    </Flex>
                  ) : (
                    okayButton()
                  )}
                </div>
              </div>
            )}
          </div>,
          document.body,
        )}
    </div>
  );
};

DatePicker.displayName = "DatePicker";
export default DatePicker;
