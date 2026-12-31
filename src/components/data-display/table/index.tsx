"use client";

import React, {
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import IProps, { FilterValue, NumberRangeValue, SearchedParam, Sort } from "./IProps";
import "../../../assets/css/components/data-display/table/styles.css";
import Button from "../../form/button";
import Checkbox from "../../form/checkbox";
import Pagination from "../../navigation/pagination";
import {
  FilterDataType,
  HTMLTableElementWithCustomAttributes,
  Option,
  TableColumnProps,
} from "../../../libs/infrastructure/types";
import Input from "../../form/input";
import SearchField from "../../form/search-field";
import Utils from "../../../libs/infrastructure/shared/Utils";
import { DATE } from "../../../libs/infrastructure/shared";
import FilterPopup from "./FilterPopup";
import { FilterOperator } from "../../../libs/infrastructure/shared/Enums";
import Select from "../../form/select";
import THeadCell from "./THeadCell";
import { getTableSelectionState } from "./selection";
import { CountActiveSearches, MatchesGlobalSearch, SerializeSearchValue } from "./search";
import {
  ExtractKey,
  GetColumnValue,
  BuildColumnGroups,
  GetColumnStorageKey,
  LoadColumnVisibility,
  SaveColumnVisibility,
  GetColumnOrderStorageKey,
  LoadColumnOrder,
  SaveColumnOrder,
  GetColumnPdfStorageKey,
  LoadColumnPdf,
  SaveColumnPdf,
  COLUMNS_POPUP_WIDTH,
  OpenAllSubrows,
  PlaceTablePopup,
  FILTER_POPUP_WIDTH,
} from "./Helpers";
import Header from "./header/Header";
import GroupRow from "./header/GroupRow";
import TBody from "./body/TBody";
import { Icon } from "../../icons";
import useStickyColumns from "./state/useStickyColumns";
import useTableQuery from "./state/useTableQuery";
import useTableDnd from "./dnd/useTableDnd";
import useTranslation from "../../../libs/core/application/hooks/useTranslation";
import TableTR from "../../../libs/core/application/locales/table/tr";
import TableEN from "../../../libs/core/application/locales/table/en";
import ITableLocale from "../../../libs/core/application/locales/table/ITableLocale";
import ColumnsPopup from "./ColumnsPopup";
import { DateRangeValue } from "../../form/date-picker/Props";
import DatePicker from "../../form/date-picker";
import GridSystem from "../../layout/grid-system";

const { Flex } = GridSystem;

/** Aranacak metin istemeyen koşullar. */
const VALUELESS_OPERATORS: readonly FilterOperator[] = [FilterOperator.Blank, FilterOperator.NotBlank];

const Table = forwardRef(
  <T extends object>(
    {
      children,
      trackBy,
      title,
      description,
      extra,
      data,
      columns,
      actions,
      rowBackgroundColor,
      selections,
      selectionDisabled,
      previousSelections,
      sortedParams,
      searchedParams,
      onPdfColumnsChange,
      onEditable,
      onDnD,
      onRowClick,
      pagination,
      config = { isSearchable: false },
    }: IProps<T>,
    ref: React.ForwardedRef<HTMLTableElementWithCustomAttributes>,
  ) => {
    // refs
    const _innerRef = useRef<HTMLTableElementWithCustomAttributes>(null);
    const _tableWrapper = useRef<HTMLDivElement>(null);
    const _tableContent = useRef<HTMLDivElement>(null);
    const _tBody = useRef<HTMLTableSectionElement>(null);
    const _columnsButton = useRef<HTMLSpanElement | null>(null);
    const _checkboxItems = useRef<(HTMLInputElement | null)[]>([]);
    const _filterCheckboxItems = useRef<(HTMLInputElement | null)[]>([]);
    const _searchTextInputs = useRef<(HTMLInputElement | null)[]>([]);
    const _searchTimeOut = useRef<NodeJS.Timeout | null>(null);
    // Sunucuya gönderilmeyi bekleyen aramalar; başka sütunda yazmak öncekini düşürmez
    const _pendingSearch = useRef<{ [key: string]: FilterValue }>({});
    // Temizle'ye basılınca artar; gönderilmeden silinen değer sayı alanlarında kalmasın diye alanlar yenilenir
    const _filterClearCount = useRef(0);
    const _filterButton = useRef<(HTMLButtonElement | null)[]>([]);
    const _globalSearchInput = useRef<HTMLInputElement>(null);
    const _selectionItems = useRef<T[]>([]);
    const _lastSentRef = useRef<T[]>([]);
    const _selectionsRef = useRef(selections);
    _selectionsRef.current = selections;

    const _subrowOpenAutomatically: boolean = config.subrow?.openAutomatically ?? false;
    const _subrowSelector: string = config.subrow?.selector ?? "subitems";
    const _subrowButton: boolean = config.subrow?.button ?? false;

    const _tableClassName: string[] = ["har-table", "scroll"];
    if (config.isStriped) _tableClassName.push("is-striped");

    // states
    const [columnNumber, setColumnNumber] = useState<number>(0);
    // Seçim ref'te tutulur; değiştiğinde satırların ve tümünü seç kutusunun yenilenmesini sağlar
    const [, setSelectionVersion] = useState<number>(0);
    const [showSubitems, setShowSubitems] = useState<{ [key: string]: boolean }>({});
    const [createTrigger, setCreateTrigger] = useState<boolean>(false);
    const [searchedText, setSearchedText] = useState<SearchedParam | null>(null);
    const [appliedSearch, setAppliedSearch] = useState<SearchedParam | null>(null);
    const [checkboxSelectedParams, setCheckboxSelectedParams] = useState<SearchedParam | null>(null);
    const [sortConfig, setSortConfig] = useState<Sort<T>[]>([]);
    const [filterButtonCoordinate, setFilterButtonCoordinate] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
    const [filterPopupContent, setFilterPopupContent] = useState<React.ReactNode | null>(null);
    const [filterPopupOption, setFilterPopupOption] = useState<{ key: string; option: Option | undefined } | null>(
      null,
    );
    const [filterPopupOptionSearchText, setFilterPopupOptionSearchText] = useState<string | null>(null);
    const [openFilter, setOpenFilter] = useState<boolean>(false);
    const [filterCurrentColumn, setFilterCurrentColumn] = useState<TableColumnProps<T> | null>(null);
    const [filterCurrentDataType, setFilterCurrentDataType] = useState<FilterDataType | null>(null);
    const [filterCurrentIndex, setFilterCurrentIndex] = useState<number | null>(null);
    const [currentPage, setCurrentPage] = useState<number>(1);
    // states -> Search
    const [columnSearchOpen, setColumnSearchOpen] = useState<boolean>(false);
    const [globalText, setGlobalText] = useState<string>("");
    const [selectedPerPage, setSelectedPerPage] = useState<number>(pagination?.perPage ?? 10);
    // states -> Columns
    const [openColumnsPopup, setOpenColumnsPopup] = useState<boolean>(false);
    const [columnsButtonCoordinate, setColumnsButtonCoordinate] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
    const [columnsVisibility, setColumnsVisibilityState] = useState<Record<string, boolean>>({});
    // states -> Columns sırası (sürükle-bırak ile değiştirilebilir kolon dizilimi)
    const [columnsOrder, setColumnsOrderState] = useState<string[]>([]);
    // states -> PDF çıktısına dahil edilecek kolonlar
    const [columnsPdf, setColumnsPdfState] = useState<Record<string, boolean>>({});
    const [pdfHydrated, setPdfHydrated] = useState(false);
    const _prevPdfSignature = useRef<string | null>(null);

    // hooks
    const { t } = useTranslation<ITableLocale>(String(config.locale ?? "tr"), {
      tr: { ...TableTR },
      en: { ...TableEN },
    });
    const titleId = useId();

    const columnsStorageKey = useMemo(
      () => GetColumnStorageKey(config.columnManagement?.storageKey, title),
      [config.columnManagement?.storageKey, title],
    );

    const columnsOrderStorageKey = useMemo(
      () => GetColumnOrderStorageKey(config.columnManagement?.storageKey, title),
      [config.columnManagement?.storageKey, title],
    );

    const columnsPdfStorageKey = useMemo(
      () => GetColumnPdfStorageKey(config.columnManagement?.storageKey, title),
      [config.columnManagement?.storageKey, title],
    );

    // Sürükle-bırak ile belirlenen sıraya göre kolonları yeniden diz.
    // Sırası olmayan (yeni eklenmiş) kolonlar mevcut konumlarını koruyarak sona eklenir.
    const orderedColumns = useMemo(() => {
      if (columnsOrder.length === 0) return columns;

      const remaining = new Map(columns.map((c, cIndex) => [String(ExtractKey(c.key) ?? c.title ?? cIndex), c]));
      const _ordered: TableColumnProps<T>[] = [];

      columnsOrder.forEach((key) => {
        const column = remaining.get(key);
        if (column) {
          _ordered.push(column);
          remaining.delete(key);
        }
      });

      remaining.forEach((column) => _ordered.push(column));

      return _ordered;
    }, [columns, columnsOrder]);

    const visibleColumns = useMemo(() => {
      return orderedColumns.map((c, cIndex) => {
        const key = String(ExtractKey(c.key) ?? c.title ?? cIndex);
        const stored = columnsVisibility[key];

        return stored === undefined ? c : { ...c, isShow: stored };
      });
    }, [orderedColumns, columnsVisibility]);

    const columnGroups = useMemo(() => BuildColumnGroups(visibleColumns), [visibleColumns]);
    const hasDndColumn = typeof onDnD === "function";
    const hasSubrowColumn = data.some((item) => _subrowSelector in item) && _subrowButton;

    const selectedPdfColumns = useMemo(() => {
      return orderedColumns.flatMap((c, cIndex) => {
        const key = String(ExtractKey(c.key) ?? c.title ?? cIndex);
        return (columnsPdf[key] ?? c.pdfExport ?? true) ? [key] : [];
      });
    }, [orderedColumns, columnsPdf]);

    const pdfColumnsSignature = useMemo(() => selectedPdfColumns.join("\0"), [selectedPdfColumns]);

    const resolvedActions = useMemo(() => {
      if (!actions?.export) return actions;

      return {
        ...actions,
        export: {
          ...actions.export,
          onClick: () => actions.export?.onClick({ pdfColumns: selectedPdfColumns }),
        },
      };
    }, [actions, selectedPdfColumns]);

    // Genel arama istemci tarafında görünen sütunların değerlerinde yapılır; sunucu modunda onChange'e bırakılır.
    const globalSearchData = useMemo(() => {
      if (config.isServerSide || !globalText.trim()) return data;
      return data.filter((item) =>
        MatchesGlobalSearch(
          visibleColumns.map((c) => GetColumnValue(item, c.key)),
          globalText,
          config.locale,
        ),
      );
    }, [config.isServerSide, config.locale, data, globalText, visibleColumns]);

    const { rows: tableRows, totalRecords } = useTableQuery({
      data: globalSearchData,
      columns: visibleColumns,
      searchedText,
      sortConfig,
      isServerSide: config.isServerSide,
      pagination,
      currentPage,
      selectedPerPage,
    });
    const selectionState = getTableSelectionState(tableRows, _selectionItems.current, {
      trackBy,
      isDisabled: selectionDisabled,
    });

    const handleScroll = useStickyColumns(
      _tableContent,
      `${visibleColumns.length}:${tableRows.length}:${currentPage}:${selectedPerPage}:${columnGroups?.length ?? 0}:${hasDndColumn ? 1 : 0}`,
    );

    useTableDnd({
      enabled: typeof onDnD === "function",
      tBodyRef: _tBody,
      data,
      onDnD,
      renderItem: config.dnd?.renderItem,
    });

    // methods
    // Sütunun metin koşulu: menüde seçilen, yoksa daha önce uygulanmış olan
    const getTextOperator = useCallback(
      (name: string): FilterOperator => {
        if (filterPopupOption?.key === name && filterPopupOption.option) {
          return filterPopupOption.option.value as FilterOperator;
        }

        const param = (config.isServerSide ? appliedSearch : searchedText)?.[name];
        if (!param || Array.isArray(param) || param.operator === FilterOperator.Between) return FilterOperator.Contains;
        return param.operator;
      },
      [filterPopupOption, config.isServerSide, appliedSearch, searchedText],
    );

    const takePendingSearch = () => {
      if (_searchTimeOut.current) clearTimeout(_searchTimeOut.current);
      const pending = _pendingSearch.current;
      _pendingSearch.current = {};
      return pending;
    };

    const handleSearch = useCallback(
      (
        name: string,
        value: string | DateRangeValue | NumberRangeValue,
        dataType?: FilterDataType,
        operatorOverride?: FilterOperator,
      ) => {
        const isNumberRange = typeof value === "object" && value !== null && ("min" in value || "max" in value);
        const isEmptyNumberRange =
          isNumberRange &&
          (value as NumberRangeValue).min === undefined &&
          (value as NumberRangeValue).max === undefined;
        const operator = isNumberRange
          ? FilterOperator.Between
          : (operatorOverride ?? getTextOperator(name));

        if (config.isServerSide) {
          if (_searchTimeOut.current) clearTimeout(_searchTimeOut.current);
          _pendingSearch.current[name] = { value: value, operator: operator };
          _searchTimeOut.current = setTimeout(
            () => {
              const pending = takePendingSearch();
              if (Object.keys(pending).length === 0) return;
              setAppliedSearch((prev) => ({ ...prev, ...pending }));
              if (pagination) pagination.onChange?.(1, selectedPerPage);
            },
            dataType === "date" ||
              dataType === "datetime-local" ||
              dataType === "date-multiple" ||
              dataType === "datetime-local-multiple"
              ? 0
              : 750,
          );
        } else {
          setSearchedText((prev) => {
            const _state = { ...prev };
            if ((value === "" && !VALUELESS_OPERATORS.includes(operator)) || isEmptyNumberRange) {
              delete _state[name];
            } else {
              _state[name] = { value: value, operator: operator };
            }
            return _state;
          });
        }
        setCurrentPage(1);
      },
      [getTextOperator, config.isServerSide, pagination, selectedPerPage],
    );

    const handleCheckboxChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
      event.stopPropagation();
      const { name, value, checked } = event.target;

      setCheckboxSelectedParams((prev) => {
        const prevFilters = (prev?.[name] as FilterValue[]) || [];
        const updatedSet = new Set(prevFilters.map((f) => String(f.value)));

        checked ? updatedSet.add(value) : updatedSet.delete(value);

        const updatedArray: FilterValue[] = Array.from(updatedSet).map((v) => ({
          value: v,
          operator: FilterOperator.Equals,
        }));

        return {
          ...prev,
          ...(updatedArray.length > 0 ? { [name]: updatedArray } : { [name]: [] }),
        };
      });
    }, []);

    const handleFilterPopupContent = (c: TableColumnProps<T>, dataType: FilterDataType, index: number | null) => {
      const key: keyof T | null = ExtractKey(c.key);
      if (!key) return;

      const handleChange = (val: string, operator?: FilterOperator) => {
        // Kolon arama satırı açıksa oradaki input da aynı değeri göstersin
        const input = _searchTextInputs.current[index ?? 0];
        if (input) input.value = val;

        handleSearch(name, val, dataType, operator);
      };

      const name = typeof c.key !== "object" ? String(c.key) : String(c.key.field);
      const filterState = config.isServerSide ? appliedSearch?.[name] : searchedText?.[name];
      const filterValue = Array.isArray(filterState) ? undefined : (filterState as FilterValue | undefined)?.value;
      const checkedFilters = Array.isArray(checkboxSelectedParams?.[name])
        ? (checkboxSelectedParams?.[name] as FilterValue[])
        : [];

      const operator = getTextOperator(name);
      const isValueless = dataType === "string" && VALUELESS_OPERATORS.includes(operator);
      const text = typeof filterValue === "object" ? "" : String(filterValue ?? "");
      // Henüz sunucuya gitmemiş değer varsa sonraki değişiklik onun üstüne yazılır
      const getLatestValue = () => _pendingSearch.current[name]?.value ?? filterValue;

      // Panel başlığındaki Clear, yalnız bu kolonun filtresini sıfırlar
      const handleClear = () => {
        if (dataType === "object" || dataType === "boolean") {
          setCheckboxSelectedParams((prev) => ({ ...prev, [name]: [] }));
          setFilterPopupOptionSearchText(null);
          return;
        }

        if (dataType === "string") {
          setFilterPopupOption({ key: name, option: filterOption[0] });
          handleChange("", FilterOperator.Contains);
          return;
        }

        if (config.isServerSide) {
          delete _pendingSearch.current[name];
          _filterClearCount.current++;
          setAppliedSearch((prev) => {
            const _state = { ...prev };
            delete _state[name];
            return _state;
          });
        } else {
          setSearchedText((prev) => {
            const _state = { ...prev };
            delete _state[name];
            return _state;
          });
        }
        setCurrentPage(1);
      };

      const hasValue =
        dataType === "object" || dataType === "boolean"
          ? checkedFilters.length > 0
          : isValueless || (filterValue !== undefined && filterValue !== "");

      const selectedOperator = filterOption.find((x) => x.value === operator) ?? filterOption[0];

      setFilterPopupContent(() => {
        let render: React.ReactNode = null;

        switch (dataType) {
          case "string":
            render = (
              <Flex flexDirection="column" gap="var(--space-8)">
                <Select
                  value={selectedOperator}
                  options={filterOption}
                  onChange={(option) => {
                    // Çarpı operatörü temizler: varsayılana (İçerir) döner
                    const next = option ?? filterOption[0];
                    const nextOperator = next.value as FilterOperator;
                    setFilterPopupOption({ key: name, option: next });
                    // Yazılı bir arama varsa ya da eski/yeni koşul metin istemiyorsa hemen yeniden uygula
                    const latest = getLatestValue();
                    const latestText = typeof latest === "object" ? "" : String(latest ?? "");
                    if (latestText || isValueless || VALUELESS_OPERATORS.includes(nextOperator)) {
                      handleSearch(name, latestText, dataType, nextOperator);
                    }
                  }}
                  placeholder={t("Table.Filters.Where.Input.Placeholder")}
                  // Varsayılan operatör seçiliyken temizlenecek bir şey yok, çarpı gösterilmez
                  config={{ clear: selectedOperator.value !== filterOption[0].value }}
                />

                <Input
                  value={text}
                  onChange={(event) => handleChange(event.target.value)}
                  placeholder={t("Table.Filters.Search.Input.Placeholder")}
                  disabled={isValueless}
                />
              </Flex>
            );
            break;
          case "number": {
            const range = (
              typeof filterValue === "object" && filterValue !== null && !("start" in filterValue) ? filterValue : {}
            ) as NumberRangeValue;

            const handleRange = (edge: "min" | "max", text: string) => {
              const number = text.trim() === "" ? undefined : Number(text);
              const latest = getLatestValue();
              const base = typeof latest === "object" && !("start" in latest) ? latest : range;
              const next: NumberRangeValue = { ...base, [edge]: Number.isNaN(number) ? undefined : number };
              handleSearch(name, next, dataType);
            };

            render = (
              <Flex gap="var(--space-8)" alignItems="center" className="number-range">
                <Input
                  key={`min-${_filterClearCount.current}`}
                  type="number"
                  inputMode="decimal"
                  value={range.min ?? ""}
                  onChange={(event) => handleRange("min", event.target.value)}
                  placeholder={t("Table.Filters.Number.Min.Placeholder")}
                  aria-label={t("Table.Filters.Number.Min.Placeholder")}
                />
                <span className="range-separator" aria-hidden="true">
                  –
                </span>
                <Input
                  key={`max-${_filterClearCount.current}`}
                  type="number"
                  inputMode="decimal"
                  value={range.max ?? ""}
                  onChange={(event) => handleRange("max", event.target.value)}
                  placeholder={t("Table.Filters.Number.Max.Placeholder")}
                  aria-label={t("Table.Filters.Number.Max.Placeholder")}
                />
              </Flex>
            );
            break;
          }
          case "date-multiple":
          case "datetime-local-multiple": {
            const filterDataType = c.filterDataType as FilterDataType;
            const isClock = ["datetime-local", "datetime-local-multiple"].includes(filterDataType);

            render = (
              <DatePicker
                variant="filled"
                color="white"
                value={filterValue as unknown as DateRangeValue}
                onChange={(value) => handleSearch(name, value, c.filterDataType)}
                direction="row"
                multiple
                config={{
                  locale: config.locale,
                  isClock: isClock,
                  isFooterButton: true,
                  step: { minutes: c.config?.step?.minutes },
                }}
              />
            );
            break;
          }
          case "object":
          case "boolean": {
            const searchText = filterPopupOptionSearchText?.toLocaleLowerCase(config.locale as string) ?? "";
            const visibleFilters =
              c.filters?.filter((filter) =>
                filter.text.toLocaleLowerCase(config.locale as string).includes(searchText),
              ) ?? [];

            render = (
              <Flex key="filter-check" flexDirection="column" gap="var(--space-8)">
                <SearchField
                  size="sm"
                  value={filterPopupOptionSearchText ?? ""}
                  onChange={(text) => setFilterPopupOptionSearchText(text)}
                  placeholder={t("Table.Filters.Search.Input.Placeholder")}
                  aria-label={t("Table.Filters.Search.Input.Placeholder")}
                  config={{ locale: config.locale }}
                />

                <div className="checkboxes-field" role="group" aria-label={c.title}>
                  <Flex flexDirection="column" gap="var(--space-8)">
                    {visibleFilters.map((filter, fIndex) => (
                      <Checkbox
                        key={`filter-check-${String(filter.value)}`}
                        ref={(element) => {
                          if (element) _filterCheckboxItems.current[fIndex] = element;
                        }}
                        variant="filled"
                        color="primary"
                        size="xs"
                        label={filter.text}
                        name={name}
                        value={filter.value as string}
                        checked={checkedFilters.some((f) => String(f.value) === String(filter.value))}
                        onChange={async (event) => await handleCheckboxChange(event)}
                      />
                    ))}
                    {visibleFilters.length === 0 && <span className="empty">{t("Table.Filters.Empty.Text")}</span>}
                  </Flex>
                </div>
              </Flex>
            );
            break;
          }
          default:
            break;
        }

        return (
          <div className="content">
            <div className="filter-header">
              <span className="title">{c.title}</span>
              <Button
                variant="borderless"
                color="primary"
                size="xs"
                disabled={!hasValue}
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  handleClear();
                }}
              >
                {t("Table.Filters.Clear.Text")}
              </Button>
            </div>
            {render}
          </div>
        );
      });
    };

    const handleColumnVisibilityChange = useCallback(
      (key: string, value: boolean) => {
        setColumnsVisibilityState((prev) => {
          const updated = { ...prev, [key]: value };
          SaveColumnVisibility(columnsStorageKey, updated);
          return updated;
        });
      },
      [columnsStorageKey],
    );

    const handleColumnOrderChange = useCallback(
      (order: string[]) => {
        setColumnsOrderState(order);
        SaveColumnOrder(columnsOrderStorageKey, order);
      },
      [columnsOrderStorageKey],
    );

    const handleColumnPdfChange = useCallback(
      (key: string, value: boolean) => {
        setColumnsPdfState((prev) => {
          const updated = { ...prev, [key]: value };
          SaveColumnPdf(columnsPdfStorageKey, updated);
          return updated;
        });
      },
      [columnsPdfStorageKey],
    );

    const handleColumnPdfChangeAll = useCallback(
      (value: boolean) => {
        setColumnsPdfState((prev) => {
          const updated = { ...prev };

          orderedColumns.forEach((c, cIndex) => {
            const key = String(ExtractKey(c.key) ?? c.title ?? cIndex);
            updated[key] = value;
          });

          // En az bir PDF kolonu seçili kalsın.
          if (!value) {
            const firstKey = String(ExtractKey(orderedColumns[0]?.key) ?? orderedColumns[0]?.title ?? 0);
            updated[firstKey] = true;
          }

          SaveColumnPdf(columnsPdfStorageKey, updated);
          return updated;
        });
      },
      [columnsPdfStorageKey, orderedColumns],
    );

    // useEffects
    useLayoutEffect(() => {
      const content = _tableContent.current;
      const maxHeight = config.scroll?.maxHeight;
      if (!content || maxHeight == null) return;

      content.style.maxHeight = typeof maxHeight === "number" ? `${maxHeight}px` : `${maxHeight}`;
    }, [config.scroll?.maxHeight]);

    useEffect(() => {
      if (!_subrowOpenAutomatically) return;
      setShowSubitems(OpenAllSubrows(data, { trackBy, selector: _subrowSelector }));
    }, [data, _subrowOpenAutomatically, _subrowSelector, trackBy]);

    useLayoutEffect(() => {
      if (visibleColumns.length === 0 && config.subrow?.render) return;

      const _tableW = _tableWrapper.current;

      if (!_tableW) return;

      const { right } = _tableW?.getBoundingClientRect();
      const _th = _tableW.querySelectorAll("thead > tr > th");
      let i: number = 0;

      _th?.forEach((th) => {
        const thRect = th.getBoundingClientRect();

        if (thRect.left < right) i++;
      });

      setColumnNumber(i - 1);
      handleScroll();
    }, [visibleColumns, handleScroll]);

    useEffect(() => {
      setColumnsVisibilityState(LoadColumnVisibility(columnsStorageKey));
    }, [columnsStorageKey]);

    useEffect(() => {
      setColumnsOrderState(LoadColumnOrder(columnsOrderStorageKey));
    }, [columnsOrderStorageKey]);

    useEffect(() => {
      _prevPdfSignature.current = null;
      setColumnsPdfState(LoadColumnPdf(columnsPdfStorageKey));
      setPdfHydrated(true);
    }, [columnsPdfStorageKey]);

    // İçerik (signature) değişmeden callback tetiklenmez → loop yok.
    // Hydrate sonrası ilk değer de parent'a basılır.
    useEffect(() => {
      if (!pdfHydrated || orderedColumns.length === 0) return;
      if (_prevPdfSignature.current === pdfColumnsSignature) return;

      _prevPdfSignature.current = pdfColumnsSignature;
      onPdfColumnsChange?.(selectedPdfColumns);
    }, [pdfHydrated, pdfColumnsSignature, selectedPdfColumns, orderedColumns.length, onPdfColumnsChange]);

    useEffect(() => {
      if (previousSelections == null) return;
      if (previousSelections.length === 0) {
        if (_selectionItems.current.length > 0) {
          _selectionItems.current = [];
          setSelectionVersion((prev) => prev + 1);
        }
        return;
      }
      const validSelections = data.filter((item) =>
        previousSelections.some((selected) => trackBy?.(selected) === trackBy?.(item)),
      );
      if (!Utils.DeepEqual(_selectionItems.current, validSelections)) {
        _selectionItems.current = validSelections;
        setSelectionVersion((prev) => prev + 1);
      }
    }, [previousSelections, data, trackBy]);

    useEffect(() => {
      if (config?.isServerSide && sortedParams) {
        const sortRecord: Record<string, string> = {};
        sortConfig?.forEach((s) => {
          if (s.direction) sortRecord[String(s.key)] = s.direction;
        });
        const query = new URLSearchParams(sortRecord);
        sortedParams(sortConfig ?? [], query.toString());
      }
    }, [sortConfig]);

    useEffect(() => {
      if (config?.isServerSide && searchedParams) {
        const searchRecord: Record<string, string> = {};

        Object.entries(appliedSearch ?? {}).forEach(([key, value]) => {
          if (Array.isArray(value)) {
            searchRecord[key] = value.map((v) => v.value).join(",");
          } else if (value && typeof value === "object") {
            searchRecord[key] = SerializeSearchValue(value.value);
          }
        });

        const query = new URLSearchParams(searchRecord);

        columns.forEach((column) => {
          const key = column.key as keyof typeof appliedSearch;
          const filterValue = appliedSearch?.[key];
          const filterArray = Array.isArray(filterValue) ? filterValue : filterValue ? [filterValue] : [];
          if ((column.filters?.length ?? 0) === filterArray.length) {
            query.delete(column.key as string);
          }
        });

        searchedParams(appliedSearch, query.toString(), filterPopupOption?.option?.value as FilterOperator);
      }
    }, [appliedSearch]);

    useEffect(() => {
      if (!checkboxSelectedParams) return;
      if (config.isServerSide) {
        const pending = takePendingSearch();
        setAppliedSearch((prev) => ({ ...prev, ...pending, ...checkboxSelectedParams }));
      } else {
        setSearchedText((prev) => ({ ...prev, ...checkboxSelectedParams }));
      }
      setCurrentPage(1);
      if (pagination) pagination.onChange?.(1, selectedPerPage);
    }, [checkboxSelectedParams]);

    useEffect(() => {
      const notify = _selectionsRef.current;
      if (typeof notify !== "function") return;
      const payload = _selectionItems.current.map((item) => ({
        ...item,
        trackByValue: trackBy?.(item),
      }));
      if (!Utils.DeepEqual(payload, _lastSentRef.current)) {
        _lastSentRef.current = payload;
        notify(payload);
      }
    }, [trackBy, data, previousSelections]);

    useEffect(() => {
      if (filterCurrentColumn && filterCurrentDataType) {
        handleFilterPopupContent(filterCurrentColumn, filterCurrentDataType, filterCurrentIndex);
      }
    }, [checkboxSelectedParams, filterPopupOption, filterPopupOptionSearchText, searchedText, appliedSearch]);

    useLayoutEffect(() => {
      if (!pagination?.currentPage) return;
      setCurrentPage(pagination?.currentPage ?? 1);
    }, [pagination?.currentPage]);

    useLayoutEffect(() => {
      setCurrentPage(1);
    }, [selectedPerPage]);

    useEffect(() => {
      if (typeof selections !== "function" && config.validation) {
        const updatedData = data.map((item) => {
          if (!("trackByValue" in item) && trackBy) {
            return { ...item, trackByValue: trackBy(item) };
          }
          return item;
        });
        config.validation?.getChangeData?.(updatedData);
      }
      handleScroll();
    }, [createTrigger]);

    useEffect(() => {
      if (typeof selections !== "function" && config.validation) {
        config.validation.getChangeData?.(data.map((d) => ({ ...d, trackByValue: trackBy?.(d) })) ?? []);
      }

      return () => {
        if (_searchTimeOut.current) clearTimeout(_searchTimeOut.current);
      };
    }, []);

    const filterOption: Option[] = [
      { value: FilterOperator.Contains, text: t("Table.Filters.Where.Input.Item.1.Text") },
      { value: FilterOperator.DoesNotContains, text: t("Table.Filters.Where.Input.Item.2.Text") },
      { value: FilterOperator.Equals, text: t("Table.Filters.Where.Input.Item.3.Text") },
      { value: FilterOperator.DoesNotEquals, text: t("Table.Filters.Where.Input.Item.4.Text") },
      { value: FilterOperator.BeginsWith, text: t("Table.Filters.Where.Input.Item.5.Text") },
      { value: FilterOperator.EndsWith, text: t("Table.Filters.Where.Input.Item.6.Text") },
      { value: FilterOperator.Blank, text: t("Table.Filters.Where.Input.Item.7.Text") },
      { value: FilterOperator.NotBlank, text: t("Table.Filters.Where.Input.Item.8.Text") },
    ];

    const getColumnKey = (c: TableColumnProps<T>) => (typeof c.key !== "object" ? String(c.key) : String(c.key?.field));

    const isColumnFilterable = useCallback(
      (c: TableColumnProps<T>) =>
        Boolean(config.isSearchable && c.key) && !["date", "datetime-local"].includes(String(c.filterDataType ?? "")),
      [config.isSearchable],
    );

    const isColumnFilterActive = useCallback(
      (c: TableColumnProps<T>) => {
        const key = getColumnKey(c);
        const params = config.isServerSide ? appliedSearch : searchedText;
        const param = params?.[key];
        // Huni yalnız filtre menüsünden gelen bir koşul varken vurgulanır; düz metin araması sayılmaz.
        if (!param || CountActiveSearches({ [key]: param }, VALUELESS_OPERATORS) === 0) return false;
        return (
          Array.isArray(param) ||
          typeof param.value === "object" ||
          param.operator !== FilterOperator.Contains ||
          Boolean(c.filters && c.filters.length > 0)
        );
      },
      // getColumnKey saf bir yardımcı, bağımlılık gerektirmez.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [config.isServerSide, appliedSearch, searchedText],
    );

    const handleFilterOpen = (c: TableColumnProps<T>, cIndex: number, rect: DOMRect) => {
      setFilterPopupOptionSearchText("");

      const firstItem = { ...data[0] };
      const firstValue = firstItem[getColumnKey(c) as keyof typeof firstItem];
      const dataType = (firstValue == null ? "string" : typeof firstValue) as FilterDataType;

      // Hazır seçenek listesi (filters) olan sütunda menü metin koşulu yerine seçim listesi gösterir.
      const popupType: FilterDataType =
        c.filters && c.filters.length > 0 && c.filterDataType !== "boolean" ? "object" : (c.filterDataType ?? dataType);

      setFilterButtonCoordinate(PlaceTablePopup(rect, FILTER_POPUP_WIDTH));
      setFilterCurrentColumn(c);
      setFilterCurrentDataType(popupType);
      setFilterCurrentIndex(cIndex);
      setOpenFilter(true);

      handleFilterPopupContent(c, popupType, cIndex);
      handleScroll();
    };

    const handleGlobalSearch = (value: string) => {
      setGlobalText(value);
      setCurrentPage(1);
      if (config.isServerSide && pagination) pagination.onChange?.(1, selectedPerPage);
      if (typeof config.globalSearch === "object") config.globalSearch.onChange?.(value);
    };

    const handleClearFilters = useCallback(() => {
      takePendingSearch();
      setSearchedText(null);
      setAppliedSearch(null);
      setCheckboxSelectedParams(null);
      setFilterPopupOption(null);
      setFilterPopupOptionSearchText(null);
      setOpenFilter(false);
      _searchTextInputs.current.forEach((input) => {
        if (input) input.value = "";
      });
      setGlobalText("");
      setCurrentPage(1);
      pagination?.onChange?.(1, selectedPerPage);
    }, [pagination, selectedPerPage]);

    useImperativeHandle(ref, () => {
      const node = _innerRef.current as HTMLTableElementWithCustomAttributes | null;
      if (node) node.filterCleaner = handleClearFilters;
      return node as HTMLTableElementWithCustomAttributes;
    }, [handleClearFilters]);

    const activeSearchCount = CountActiveSearches(
      config.isServerSide ? appliedSearch : searchedText,
      VALUELESS_OPERATORS,
    );
    const hasHiddenColumns = Object.values(columnsVisibility).some((visible) => visible === false);

    return (
      <div
        ref={_tableWrapper}
        className={_tableClassName.join(" ")}
        aria-labelledby={title ? titleId : undefined}
      >
        {(title ||
          description ||
          extra ||
          actions ||
          config.globalSearch ||
          config.isSearchable ||
          React.Children.count(children) > 0) && (
          <Header
            states={{ createTrigger: { get: createTrigger, set: setCreateTrigger } }}
            title={title}
            titleId={titleId}
            description={description}
            extra={
              extra || React.Children.count(children) > 0 ? (
                <>
                  {extra}
                  {children}
                </>
              ) : undefined
            }
            actions={resolvedActions}
            locale={config.locale}
            search={
              config.globalSearch ? (
                <label className="global-search">
                  <Icon icon="MagnifyingGlass" size={16} />
                  <input
                    ref={_globalSearchInput}
                    type="search"
                    value={globalText}
                    placeholder={
                      (typeof config.globalSearch === "object" && config.globalSearch.placeholder) ||
                      t("Table.Search.Global.Placeholder")
                    }
                    aria-label={
                      (typeof config.globalSearch === "object" && config.globalSearch.placeholder) ||
                      t("Table.Search.Global.Placeholder")
                    }
                    autoComplete="off"
                    onChange={(event) => handleGlobalSearch(event.target.value)}
                  />
                  {globalText && (
                    <button
                      type="button"
                      className="search-clear"
                      aria-label={t("Table.Search.Clear")}
                      onClick={() => {
                        handleGlobalSearch("");
                        _globalSearchInput.current?.focus();
                      }}
                    >
                      <Icon icon="X" size={16} />
                    </button>
                  )}
                </label>
              ) : undefined
            }
            tools={
              config.isSearchable || config.columnManagement?.enabled !== false ? (
                <div className="tool-buttons">
                  {config.isSearchable && (
                    <button
                      type="button"
                      className="tool-button"
                      aria-label={t("Table.Search.Column.Toggle")}
                      title={t("Table.Search.Column.Toggle")}
                      aria-expanded={columnSearchOpen}
                      onClick={() => setColumnSearchOpen((prev) => !prev)}
                    >
                      <Icon icon="MagnifyingGlass" size={16} />
                      {activeSearchCount > 0 && (
                        <span className="count" aria-hidden="true">
                          {activeSearchCount}
                        </span>
                      )}
                    </button>
                  )}

                  {config.columnManagement?.enabled !== false && (
                    <span ref={_columnsButton}>
                      <button
                        type="button"
                        className={["tool-button", hasHiddenColumns ? "has-hidden" : undefined]
                          .filter(Boolean)
                          .join(" ")}
                        aria-label={t("Table.Header.Extra.ColumnManager.Button.Text")}
                        title={t("Table.Header.Extra.ColumnManager.Button.Text")}
                        aria-haspopup="dialog"
                        aria-expanded={openColumnsPopup}
                        onClick={(event) => {
                          event.preventDefault();
                          event.stopPropagation();

                          const rect = event.currentTarget.getBoundingClientRect();
                          setColumnsButtonCoordinate(PlaceTablePopup(rect, COLUMNS_POPUP_WIDTH));
                          setOpenColumnsPopup((prev) => !prev);
                        }}
                      >
                        <Icon icon="Columns" size={16} />
                      </button>
                    </span>
                  )}
                </div>
              ) : undefined
            }
          />
        )}

        <div ref={_tableContent} className="content" onScroll={handleScroll}>
          <table ref={_innerRef}>
            <thead>
              {columnGroups && (
                <GroupRow
                  groups={columnGroups}
                  hasDnd={hasDndColumn}
                  hasSelection={!!selections}
                  hasSubrow={hasSubrowColumn}
                />
              )}

              <tr key="selection">
                {hasDndColumn && (
                  <th className="dnd-col sticky sticky-left" data-sticky-position="left" style={{ bottom: 0 }} />
                )}

                {selections && (
                  <th className="selection-col sticky sticky-left" data-sticky-position="left" style={{ bottom: 0 }}>
                    <Checkbox
                      variant="filled"
                      color="primary"
                      checked={selectionState === "all"}
                      indeterminate={selectionState === "some"}
                      onChange={(event) => {
                        _checkboxItems.current.forEach((item) => {
                          if (item && item.checked !== event.target.checked) item.click();
                        });
                      }}
                    />
                  </th>
                )}

                {hasSubrowColumn && (
                  <th className="subrow-col sticky sticky-left" data-sticky-position="left" style={{ bottom: 0 }}></th>
                )}

                <THeadCell
                  refs={{ filterButtons: _filterButton }}
                  states={{ sort: { get: sortConfig, set: setSortConfig } }}
                  methods={{
                    isFilterable: isColumnFilterable,
                    isFilterActive: isColumnFilterActive,
                    handleFilter: handleFilterOpen,
                  }}
                  columns={visibleColumns}
                  config={config}
                  labels={{
                    sort: (columnTitle) => t("Table.Sort.Label", columnTitle),
                    filter: (columnTitle) => t("Table.Filter.Label", columnTitle),
                  }}
                />
              </tr>

              {config?.isSearchable && (
                <tr
                  key="isSearchable"
                  className={["search-row", columnSearchOpen ? "is-open" : undefined].filter(Boolean).join(" ")}
                  // Kapalı arama satırındaki alanlar klavyeyle ve ekran okuyucuyla erişilemez olur.
                  inert={!columnSearchOpen}
                >
                  {hasDndColumn && <th className="dnd-col sticky sticky-left" data-sticky-position="left"></th>}

                  {selections && <th className="selection-col sticky sticky-left" data-sticky-position="left"></th>}

                  {hasSubrowColumn && <th className="subrow-col sticky sticky-left" data-sticky-position="left"></th>}

                  {visibleColumns.map((c, cIndex) => {
                    if (c.isShow === false) return null;

                    const key = typeof c.key !== "object" ? String(c.key) : String(c.key?.field);
                    const filterDataType = c.filterDataType as FilterDataType;
                    const isDateSingle = ["date", "datetime-local"].includes(filterDataType);
                    const isDate = ["date-multiple", "datetime-local-multiple"].includes(filterDataType);

                    let _className: string[] = [];

                    const filterState = config.isServerSide ? appliedSearch?.[key] : searchedText?.[key];
                    const filterValue = Array.isArray(filterState) ? "" : (filterState as FilterValue)?.value;
                    const hasOptionList = Boolean(c.filters && c.filters.length > 0);
                    const selectedBooleanFilters =
                      (filterDataType === "boolean" || hasOptionList) && Array.isArray(filterState)
                        ? (filterState as FilterValue[])
                        : [];
                    const isAllBooleanFiltersSelected =
                      selectedBooleanFilters.length > 0 && selectedBooleanFilters.length === (c.filters?.length ?? 0);
                    const hasActiveBooleanFilter = selectedBooleanFilters.length > 0;
                    const booleanFilterDisplay = isAllBooleanFiltersSelected
                      ? t("Table.Filters.All.Text")
                      : hasActiveBooleanFilter
                        ? selectedBooleanFilters
                            .map(
                              (f) =>
                                c.filters?.find((opt) => String(opt.value) === String(f.value))?.text ??
                                String(f.value),
                            )
                            .join(", ")
                        : "";
                    const isClockDateRange = filterDataType === "datetime-local-multiple";
                    const dateRangeValue =
                      isDate &&
                      filterValue &&
                      typeof filterValue === "object" &&
                      "start" in filterValue &&
                      "end" in filterValue
                        ? (filterValue as DateRangeValue)
                        : null;
                    const formatFilterDate = (value: string) => {
                      if (!value || !DATE.IsValid(value)) return "";
                      const date = new Date(value.includes("T") ? value : `${value}T00:00:00`);
                      if (!DATE.IsValid(date)) return "";
                      const lang = String(config.locale ?? "tr");
                      return isClockDateRange || filterDataType === "datetime-local"
                        ? DATE.VerboseWithTime(date, lang)
                        : DATE.DMY(date);
                    };
                    const dateFilterDisplay = dateRangeValue
                      ? [
                          formatFilterDate(String(dateRangeValue.start ?? "")),
                          formatFilterDate(String(dateRangeValue.end ?? "")),
                        ]
                          .filter(Boolean)
                          .join(" - ")
                      : "";
                    const range = (
                      !isDate && filterValue && typeof filterValue === "object" ? filterValue : {}
                    ) as NumberRangeValue;
                    const numberRange = range.min !== undefined || range.max !== undefined;
                    const numberRangeDisplay = numberRange ? `${range.min ?? ""} – ${range.max ?? ""}`.trim() : "";
                    const inputDisplayValue = isDate
                      ? dateFilterDisplay
                      : numberRange
                        ? numberRangeDisplay
                        : booleanFilterDisplay || (typeof filterValue === "object" ? "" : String(filterValue ?? ""));
                    // Seçenekli, tarih ve sayı aralıklı sütunlarda değer filtre menüsünden gelir, input yalnız gösterir.
                    const isReadOnlySearch = Boolean((c.filters && c.filters.length > 0) || isDate || numberRange);
                    const inputTitle =
                      (hasActiveBooleanFilter && booleanFilterDisplay) ||
                      dateFilterDisplay ||
                      numberRangeDisplay ||
                      undefined;

                    if (c.config?.sticky) _className.push(`sticky sticky-${c.config.sticky}`);
                    if (c.config?.alignContent) _className.push(`align-content-${c.config.alignContent}`);

                    return (
                      <th
                        key={`column-search-${cIndex}`}
                        {...(_className.length > 0 && { className: _className.join(" ") })}
                        {...(c.config?.sticky && { "data-sticky-position": c.config.sticky })}
                      >
                        <div className="search-collapse">
                          <div className="search-inner">
                            {c.key ? (
                              isDateSingle ? (
                                <DatePicker
                                  color="white"
                                  variant="outlined"
                                  size="md"
                                  name={key}
                                  value={typeof filterValue === "string" ? filterValue : ""}
                                  onChange={(value) => handleSearch(key, value, filterDataType)}
                                  onClick={() => handleScroll()}
                                  config={{
                                    locale: config.locale,
                                    isClock: filterDataType === "datetime-local",
                                    isFooterButton: true,
                                    step: { minutes: c.config?.step?.minutes },
                                  }}
                                />
                              ) : hasOptionList || filterDataType === "boolean" ? (
                                // Seçenekli sütunda arama alanı yerine seçim alanı: menüyü bu hücreye bağlı açar.
                                <div className="search-select">
                                  <button
                                    type="button"
                                    className={["trigger", hasActiveBooleanFilter ? "has-value" : undefined]
                                      .filter(Boolean)
                                      .join(" ")}
                                    tabIndex={columnSearchOpen ? undefined : -1}
                                    title={inputTitle}
                                    aria-haspopup="dialog"
                                    aria-label={`${String(c.title ?? key)}: ${
                                      booleanFilterDisplay || t("Table.Filters.Boolean.Placeholder")
                                    }`}
                                    onClick={(event) => {
                                      event.preventDefault();
                                      event.stopPropagation();
                                      handleFilterOpen(c, cIndex, event.currentTarget.getBoundingClientRect());
                                    }}
                                  >
                                    <span>{booleanFilterDisplay || t("Table.Filters.Boolean.Placeholder")}</span>
                                    <Icon icon="ChevronDown" size={16} />
                                  </button>
                                  {hasActiveBooleanFilter && (
                                    <button
                                      type="button"
                                      className="search-clear"
                                      tabIndex={columnSearchOpen ? undefined : -1}
                                      aria-label={t("Table.Search.Clear")}
                                      onClick={() => setCheckboxSelectedParams((prev) => ({ ...prev, [key]: [] }))}
                                    >
                                      <Icon icon="X" size={16} />
                                    </button>
                                  )}
                                </div>
                              ) : (
                                <div className="search-wrap">
                                  <input
                                    // Aralık gösterimi controlled, yazılan metin uncontrolled: geçişte alan yenilenir
                                    key={numberRange ? "range" : "text"}
                                    ref={(element) => {
                                      _searchTextInputs.current[cIndex] = element;
                                    }}
                                    type="search"
                                    tabIndex={columnSearchOpen ? undefined : -1}
                                    {...(isReadOnlySearch
                                      ? { value: inputDisplayValue }
                                      : { defaultValue: inputDisplayValue })}
                                    title={inputTitle}
                                    placeholder={
                                      isDate
                                        ? t("Table.Filters.DateRange.Placeholder")
                                        : t("Table.Search.Column.Placeholder", String(c.title ?? key))
                                    }
                                    aria-label={t("Table.Search.Column.Placeholder", String(c.title ?? key))}
                                    name={key}
                                    autoComplete="off"
                                    readOnly={isReadOnlySearch}
                                    onClick={() => handleScroll()}
                                    onChange={(event) =>
                                      handleSearch(event.currentTarget.name, event.currentTarget.value)
                                    }
                                  />
                                  {inputDisplayValue && (!isReadOnlySearch || numberRange) && (
                                    <button
                                      type="button"
                                      className="search-clear"
                                      tabIndex={columnSearchOpen ? undefined : -1}
                                      aria-label={t("Table.Search.Clear")}
                                      // Odak inputta kalsın: blur olursa alan daralır ve tıklama düğmeyi kaçırır.
                                      onMouseDown={(event) => event.preventDefault()}
                                      onClick={() => {
                                        const input = _searchTextInputs.current[cIndex];
                                        if (input && !numberRange) input.value = "";
                                        // Aralık silinince alan yenilenir; odak yeni alana verilsin diye önce uygulanır
                                        flushSync(() => handleSearch(key, ""));
                                        _searchTextInputs.current[cIndex]?.focus();
                                      }}
                                    >
                                      <Icon icon="X" size={16} />
                                    </button>
                                  )}
                                </div>
                              )
                            ) : null}
                          </div>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              )}
            </thead>

            <tbody ref={_tBody}>
              <TBody
                data={tableRows}
                columns={visibleColumns}
                refs={{ _checkboxItems: _checkboxItems, _selectionItems: _selectionItems }}
                states={{
                  columnNumber: { get: columnNumber },
                  showSubitems: { get: showSubitems, set: setShowSubitems },
                }}
                methods={{
                  trackBy: trackBy,
                  selections: selections,
                  onSelectionChange: () => setSelectionVersion((prev) => prev + 1),
                  selectionDisabled: selectionDisabled,
                  onDnD: onDnD,
                  onEditable: onEditable,
                  onRowClick: onRowClick,
                  rowBackgroundColor: rowBackgroundColor,
                }}
                config={config}
              />
            </tbody>
          </table>
        </div>

        <FilterPopup
          refs={{ tableContent: _tableContent, buttons: _filterButton }}
          states={{ open: { get: openFilter, set: setOpenFilter } }}
          coordinate={filterButtonCoordinate}
          label={t("Table.Filters.Popup.Label")}
        >
          {filterPopupContent}
        </FilterPopup>

        {config.columnManagement?.enabled !== false && (
          <ColumnsPopup
            refs={{ tableContent: _tableContent, button: _columnsButton }}
            states={{
              open: { get: openColumnsPopup, set: setOpenColumnsPopup },
              visibility: { get: columnsVisibility, set: handleColumnVisibilityChange },
              order: { get: columnsOrder, set: handleColumnOrderChange },
              pdf: { get: columnsPdf, set: handleColumnPdfChange, setAll: handleColumnPdfChangeAll },
            }}
            coordinate={columnsButtonCoordinate}
            columns={orderedColumns}
            config={config}
          />
        )}

        <div className="footer">
          {pagination ? (
            <Pagination
              totalRecords={totalRecords}
              currentPage={currentPage}
              perPage={selectedPerPage}
              locale={config.locale}
              showFirstLast={false}
              onChange={(nextPage, perPage) => {
                setCurrentPage(nextPage);
                setSelectedPerPage(perPage);
                pagination.onChange?.(nextPage, perPage);
              }}
            />
          ) : (
            <span>
              {t("Table.Pagination.Information.Text", totalRecords === 0 ? 0 : 1, totalRecords, totalRecords)}
            </span>
          )}
        </div>
      </div>
    );
  },
);

// export default memo(Table, <T extends object>(prevProps: IProps<T>, nextProps: IProps<T>) => {
//   const data = Utils.DeepEqual(prevProps.data, nextProps.data);
//   const columns = Utils.DeepEqual(prevProps.columns, nextProps.columns);
//   const actions = Utils.DeepEqual(prevProps.actions, nextProps.actions);
//   const previousSelections = Utils.DeepEqual(prevProps.previousSelections, nextProps.previousSelections);
//   const pagination = Utils.DeepEqual(prevProps.pagination, nextProps.pagination);

//   return data && columns && actions && previousSelections && pagination;
// }) as <T extends object>(props: IProps<T> & { ref?: React.Ref<HTMLTableElement> }) => React.JSX.Element;

Table.displayName = "Table";

export default memo(Table) as <T extends object>(
  props: IProps<T> & { ref?: React.Ref<HTMLTableElement> },
) => React.JSX.Element;
