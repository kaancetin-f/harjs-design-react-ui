"use client";

import React from "react";
import useTranslation from "../../../libs/core/application/hooks/useTranslation";
import Button from "../../form/button";
import SegmentedControl from "../../form/segmented-control";
import { Icon } from "../../icons";
import Flex from "../../layout/grid-system/flex/Flex";
import ICalendarLocale from "../../../libs/core/application/locales/calendar/ICalendarLocale";
import CalendarTR from "../../../libs/core/application/locales/calendar/tr";
import CalendarEN from "../../../libs/core/application/locales/calendar/en";
import { CalendarConfig, CalendarStates } from "./IProps";
import {
  DEFAULT_VIEW,
  DEFAULT_WEEK_STARTS_ON,
  VIEWS,
  formatCalendarTitle,
  shiftDate,
} from "./helpers";

interface IProps {
  states: CalendarStates;
  config?: CalendarConfig;
}

const Header = ({ states, config }: IProps) => {
  // variables
  const locale = config?.locale ?? "tr";
  const view = states.view.get ?? DEFAULT_VIEW;

  // hooks
  const { t } = useTranslation<ICalendarLocale>(String(locale), {
    tr: { ...CalendarTR },
    en: { ...CalendarEN },
  });

  // methods
  const changeDate = (direction: "today" | "prev" | "next") => {
    if (direction === "today") {
      states.currentDate.set(new Date());
      return;
    }
    states.currentDate.set((prev) => shiftDate(prev, view, direction === "next" ? 1 : -1));
  };

  return (
    <div className="header">
      <Flex alignItems="center" gap="var(--space-8)" className="nav">
        <Button variant="outlined" color="gray" size="md" onClick={() => changeDate("today")}>
          {t("Calendar.Today")}
        </Button>
        <Button
          variant="borderless"
          color="gray"
          border={{ radius: "full" }}
          shape="square"
          size="sm"
          aria-label={t("Calendar.Previous")}
          icon={{ element: <Icon icon="CaretLeft" size={16} fill="currentColor" /> }}
          onClick={() => changeDate("prev")}
        />
        <Button
          variant="borderless"
          color="gray"
          border={{ radius: "full" }}
          shape="square"
          size="sm"
          aria-label={t("Calendar.Next")}
          icon={{ element: <Icon icon="CaretRight" size={16} fill="currentColor" /> }}
          onClick={() => changeDate("next")}
        />
        <h2 className="title">
          {formatCalendarTitle(states.currentDate.get, view, locale, config?.weekStartsOn ?? DEFAULT_WEEK_STARTS_ON)}
        </h2>
      </Flex>

      {/* Figma: görünüm seçimi Segmented Control ile yapılır */}
      <SegmentedControl
        size="sm"
        aria-label={t("Calendar.View")}
        value={view}
        options={VIEWS.map((item) => ({
          value: item,
          label: t(`Calendar.View.${item}` as keyof ICalendarLocale),
        }))}
        onChange={(next) => states.view.set(next as typeof view)}
      />
    </div>
  );
};

Header.displayName = "Calendar.Header";
export default Header;
