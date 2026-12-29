import React, { Dispatch, memo, SetStateAction } from "react";
import { Icon } from "../../icons";
import { ExtractKey } from "./Helpers";
import { Config, Sort } from "./IProps";
import { NextSortDirection } from "./search";
import { TableColumnProps } from "../../../libs/infrastructure/types";

const SORT_ICON = { asc: "ArrowUp", desc: "ArrowDown" } as const;

const MemoizedTHeadCell = function <T extends object>({
  refs,
  states,
  methods,
  columns,
  config,
  labels,
}: {
  refs: {
    filterButtons: React.MutableRefObject<(HTMLButtonElement | null)[]>;
  };
  states: {
    sort: {
      get: Sort<T>[];
      set: Dispatch<SetStateAction<Sort<T>[]>>;
    };
  };
  methods: {
    isFilterable: (column: TableColumnProps<T>) => boolean;
    isFilterActive: (column: TableColumnProps<T>) => boolean;
    handleFilter: (column: TableColumnProps<T>, index: number, rect: DOMRect) => void;
  };
  columns: TableColumnProps<T>[];
  config: Config<T>;
  labels: { sort: (title: string) => string; filter: (title: string) => string };
}) {
  return (
    <>
      {columns.map((c, cIndex) => {
        // variables
        const { isProperties = true } = c.config ?? {};

        if (c.isShow === false) return;

        const columnKeyString = String(ExtractKey(c.key) ?? cIndex);
        const direction = states.sort.get.find((s) => String(s.key) === columnKeyString)?.direction ?? null;
        const isSortable = Boolean(config.isProperties && isProperties && c.key);
        const isFilterable = methods.isFilterable(c);
        const title = typeof c.title === "string" ? c.title : columnKeyString;

        // refs
        const _className: string[] = [];
        if (c.config?.sticky) _className.push(`sticky sticky-${c.config.sticky}`);
        if (!c.config?.width) _className.push("min-w");
        if (c.config?.alignContent) _className.push(`align-content-${c.config.alignContent}`);

        const _filterClassName: string[] = ["filter-trigger"];
        if (methods.isFilterActive(c)) _filterClassName.push("is-active");

        // methods
        const handleSort = () => {
          const key = ExtractKey(c.key) as keyof T;
          const next = NextSortDirection(direction);
          // Tek sütunlu sıralama: yeni sütun seçilince önceki sıralama bırakılır.
          states.sort.set(next ? [{ key, direction: next }] : []);
        };

        return (
          <th
            key={`column-head-${columnKeyString}`}
            {...(_className.length > 0 && { className: _className.join(" ") })}
            {...(c.config?.width ? { style: { minWidth: c.config.width, maxWidth: c.config.width } } : { style: {} })}
            {...(c.config?.sticky && { "data-sticky-position": c.config.sticky })}
            {...(isSortable && {
              "aria-sort": direction === "asc" ? "ascending" : direction === "desc" ? "descending" : "none",
            })}
          >
            <div className="head-content">
              {isSortable ? (
                <button type="button" className="sort" aria-label={labels.sort(title)} onClick={handleSort}>
                  <Icon icon={direction ? SORT_ICON[direction] : "ArrowDownUp"} size={16} />
                  <span>{c.title}</span>
                </button>
              ) : (
                <span className="title">{c.title}</span>
              )}

              {isFilterable && (
                <button
                  ref={(element) => {
                    refs.filterButtons.current[cIndex] = element;
                  }}
                  type="button"
                  className={_filterClassName.join(" ")}
                  aria-label={labels.filter(title)}
                  aria-haspopup="dialog"
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    methods.handleFilter(c, cIndex, event.currentTarget.getBoundingClientRect());
                  }}
                >
                  <Icon icon="Filter" size={16} />
                </button>
              )}
            </div>
          </th>
        );
      })}
    </>
  );
};

MemoizedTHeadCell.displayName = "Table.HeadCell";

// React.memo kullanımı sırasında generic tipi koruyoruz.
const THeadCell = memo(MemoizedTHeadCell) as typeof MemoizedTHeadCell;

export default THeadCell;
