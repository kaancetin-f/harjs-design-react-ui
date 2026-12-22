"use client";

import React, { useEffect, useRef, useState } from "react";
import IProps from "./IProps";
import "../../../assets/css/components/charts/pie/pie.css";

const Pie: React.FC<IProps> = ({ title, data, size }) => {
  // refs
  const _arPieChart = useRef<HTMLDivElement>(null);

  // states
  const [conic, setConic] = useState<string[]>([]);

  // variables
  const conicColors = [
    ["var(--yellow-300)", "var(--black)"],
    ["var(--yellow-400)", "var(--black)"],
    ["var(--orange-400)", "var(--white)"],
    ["var(--red-500)", "var(--white)"],
    ["var(--pink-600)", "var(--white)"],
    ["var(--purple-900)", "var(--white)"],
    ["var(--purple-700)", "var(--white)"],
    ["var(--blue-700)", "var(--white)"],
    ["var(--cyan-700)", "var(--white)"],
    ["var(--teal-400)", "var(--black)"],
  ];

  // useEffects
  useEffect(() => {
    if (!_arPieChart.current || data.length === 0) return;

    const conicGradients: string[] = [];
    let total = data.reduce((sum, value) => sum + value.value, 0);
    let normalizedData = data.map((value) => (value.value / total) * 100);
    let start = 0;

    // Her dilimin conic-gradient aralığını yüzdeye göre hesapla.
    normalizedData.forEach((percent, index) => {
      let end = start + percent;

      if (index === 0) conicGradients.push(`var(--color-background-floating) ${start + 0.5}% ${start}%`);
      conicGradients.push(`${conicColors[index][0]} ${start}% ${end}%`);
      conicGradients.push(`var(--color-background-floating) ${end}% ${end + 0.5}%`);

      start = end;
    });

    setConic(conicGradients);
  }, [data]);

  return (
    <div className="har-pie-chart-wrapper">
      <div className="title">
        <span>{title}</span>
      </div>

      <div>
        <div
          ref={_arPieChart}
          className="har-pie-chart"
          style={{ background: `conic-gradient(${conic.join(", ")})`, width: size, height: size }}
        >
          <article>{/* Grafik yüzdesi burada olabilir */}</article>
        </div>

        <div className="information-field">
          {data.map((item, index) => (
            <article key={index}>
              <span style={{ backgroundColor: conicColors[index][0] }}>
                <span style={{ color: conicColors[index][1] }}>{item.value}</span>
              </span>
              <span>{item.text}</span>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};

Pie.displayName = "Pie";
export default Pie;
