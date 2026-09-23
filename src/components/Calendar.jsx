import { useMemo, useState } from "react";
import { useApp } from "../context/AppContext";
import {
  WEEKDAY_LABELS,
  addMonths,
  formatMonthYear,
  getMonthMatrix,
  isToday as isDateToday,
  toDateKey,
} from "../lib/dateUtils";
import CalendarDay from "./CalendarDay";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";
import "./Calendar.css";

export default function Calendar({ onSelectDay }) {
  const { days } = useApp();
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const weeks = useMemo(
    () => getMonthMatrix(cursor.getFullYear(), cursor.getMonth()),
    [cursor]
  );

  function goToday() {
    const now = new Date();
    setCursor(new Date(now.getFullYear(), now.getMonth(), 1));
  }

  return (
    <section className="calendar card">
      <div className="calendar__header">
        <h2 className="calendar__title">{formatMonthYear(cursor)}</h2>
        <div className="calendar__controls">
          <button type="button" className="btn btn-secondary btn-sm" onClick={goToday}>
            Hoy
          </button>
          <div className="calendar__arrows">
            <button
              type="button"
              className="calendar__arrow"
              onClick={() => setCursor((c) => addMonths(c, -1))}
              aria-label="Mes anterior"
            >
              <ChevronLeftIcon />
            </button>
            <button
              type="button"
              className="calendar__arrow"
              onClick={() => setCursor((c) => addMonths(c, 1))}
              aria-label="Mes siguiente"
            >
              <ChevronRightIcon />
            </button>
          </div>
        </div>
      </div>

      <div className="calendar__weekdays">
        {WEEKDAY_LABELS.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>

      <div className="calendar__grid">
        {weeks.map((week, wi) => (
          <div className="calendar__week" key={wi}>
            {week.map((date) => {
              const dateKey = toDateKey(date);
              return (
                <CalendarDay
                  key={dateKey}
                  date={date}
                  record={days[dateKey]}
                  isCurrentMonth={date.getMonth() === cursor.getMonth()}
                  isToday={isDateToday(date)}
                  onSelect={() => onSelectDay(dateKey)}
                />
              );
            })}
          </div>
        ))}
      </div>

      <div className="calendar__legend">
        <span><i className="dot dot--success" /> Cumplido</span>
        <span><i className="dot dot--warning" /> Pendiente</span>
        <span><i className="dot dot--danger" /> No cumplido</span>
        <span><i className="dot dot--empty" /> Sin registro</span>
      </div>
    </section>
  );
}
