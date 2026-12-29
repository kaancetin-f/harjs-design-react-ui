"use client";

import React, { useMemo } from "react";
import IProps from "./IProps";
import "../../../assets/css/components/charts/pie/styles.css";
import { formatPercent, getConicGradient, getSlices } from "./helpers";

const Pie: React.FC<IProps> = ({ title, data, size }) => {
  // hooks
  const slices = useMemo(() => getSlices(data), [data]);

  return (
    <div className="har-pie-chart-wrapper">
      <div className="title">
        <span>{title}</span>
      </div>

      <div>
        <div
          className="har-pie-chart"
          aria-hidden="true"
          style={{ background: getConicGradient(slices), width: size, height: size }}
        >
          <article>{/* Grafik yüzdesi burada olabilir */}</article>
        </div>

        <div className="information-field">
          {slices.map(({ key, text, percent, background, color }) => (
            <article key={key}>
              <span style={{ backgroundColor: background }}>
                <span style={{ color }}>{formatPercent(percent)}</span>
              </span>
              <span>{text}</span>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};

Pie.displayName = "Pie";
export default Pie;
