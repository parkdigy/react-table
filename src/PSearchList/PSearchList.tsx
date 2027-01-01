import React, { useCallback, useMemo, useRef, useState } from 'react';
import classNames from 'classnames';
import { Box, Grid, Stack } from '@mui/material';
import {
  type PSearchListProps as Props,
  type PSearchListCommands,
  type PSearchListData,
  type PSearchListSearchInfo,
  type PSearchListItem,
} from './PSearchList.types';
import {
  type PFormCheckValueItemCommands,
  type PFormDateRangePickerCommands,
  type PFormDateValueItemCommands,
  PFormHidden,
  type PFormMonthPickerCommands,
  type PFormMonthRangePickerCommands,
  type PFormRangeValueItemNameCommands,
  type PFormValue,
  type PFormValueMap,
  type PFormYearRangePickerCommands,
  PSearch,
  type PSearchCommands,
  PSearchGroup,
} from '@pdg/react-form';
import dayjs from 'dayjs';
import { equal, notEmpty } from '@pdg/compare';
import { getSearchInfo } from './PSearchList.function.private';
import { useAutoUpdateRef, useChanged, useEventEffect, useFirstSkipChanged, useForwardRef } from '@pdg/react-hook';
import { useLocation } from 'react-router';
import { deHash } from '../@util.private';
import SimpleBarCore from 'simplebar-core';
import PTablePagination from '../PTablePagination';
import SimpleBar from 'simplebar-react';
import { useResizeDetector } from 'react-resize-detector';

function PSearchList<T extends PSearchListItem = PSearchListItem>({
  ref,
  className,
  style: initStyle,
  sx,
  color,
  hash,
  fullHeight,
  search,
  betweenSearchListComponent,
  items,
  paging,
  pagingAlign = 'center',
  spacing,
  slotProps,
  onGetData,
  onRenderItem,
  onRequestHashChange,
}: Props<T>) {
  /********************************************************************************************************************
   * Use
   * ******************************************************************************************************************/

  const location = useLocation();

  /********************************************************************************************************************
   * Ref
   * ******************************************************************************************************************/

  const simpleBarRef = useRef<SimpleBarCore>(null);
  const initPathRef = useRef(location.pathname);
  const searchRef = useRef<PSearchCommands>(undefined);
  const lastGetDataDataRef = useRef<PFormValueMap>({});
  const onGetDataRef = useAutoUpdateRef(onGetData);
  const onRequestHashChangeRef = useAutoUpdateRef(onRequestHashChange);
  const [containerHeight, setContainerHeight] = useState<number | undefined>();
  const [pagingHeight, setPagingHeight] = useState<number | undefined>();

  /********************************************************************************************************************
   * State
   * ******************************************************************************************************************/

  const [isFirstSearchSubmit, setIsFirstSearchSubmit] = useState(true);
  const [listData, setListData] = useState<PSearchListData<T> | undefined>(items ? { items, paging } : undefined);

  /********************************************************************************************************************
   * Changed
   * ******************************************************************************************************************/

  useChanged(() => {
    if (items) {
      setListData({ items, paging });
    } else {
      setListData(undefined);
    }
  }, [items, paging]);

  /********************************************************************************************************************
   * ResizeDetector
   * ******************************************************************************************************************/

  const { ref: containerHeightDetector } = useResizeDetector({
    handleHeight: true,
    handleWidth: false,
    onResize() {
      if (containerHeightDetector.current) {
        setContainerHeight(containerHeightDetector.current.getBoundingClientRect().height);
      } else {
        setContainerHeight(undefined);
      }
    },
  });

  const { ref: pagingHeightResizeDetector } = useResizeDetector({
    handleHeight: true,
    handleWidth: false,
    onResize() {
      if (pagingHeightResizeDetector.current) {
        setPagingHeight(pagingHeightResizeDetector.current.getBoundingClientRect().height);
      } else {
        setPagingHeight(undefined);
      }
    },
  });

  /********************************************************************************************************************
   * searchInfo
   * ******************************************************************************************************************/

  const [searchInfo, setSearchInfo] = useState<PSearchListSearchInfo>(() => getSearchInfo(search));
  useFirstSkipChanged(() => setSearchInfo(getSearchInfo(search)), [search]);

  /********************************************************************************************************************
   * Function
   * ******************************************************************************************************************/

  /** getData */
  const getData = useCallback(
    (data: PFormValueMap) => {
      lastGetDataDataRef.current = data;

      if (onGetDataRef.current) {
        onGetDataRef.current(data).then(setListData);
      }
    },
    [onGetDataRef]
  );
  const getDataRef = useAutoUpdateRef(getData);

  /** simpleBarScrollToTop */
  const simpleBarScrollToTop = useCallback(() => {
    simpleBarRef.current?.getScrollElement()?.scrollTo({ top: 0 });
  }, []);

  /** hashToSearchValue */
  const hashToSearchValue = useCallback((): PFormValueMap | undefined => {
    const commands = searchRef.current;
    if (commands) {
      commands.resetAll();

      const hashValues = deHash();
      Object.entries(hashValues).forEach(([name, value]) => {
        if (name === 'page') {
          commands.setValue(name, Number(value) || 1);
        } else {
          const itemCommands = commands.getItem(name);
          if (itemCommands) {
            switch (itemCommands.getType()) {
              case 'PFormCheckbox':
                if (notEmpty(value)) {
                  const checkCommands = itemCommands as PFormCheckValueItemCommands<any>;
                  if (value.toString() === itemCommands.getValue()?.toString()) {
                    checkCommands.setChecked(true);
                  } else if (value.toString() === checkCommands.getUncheckedValue()?.toString()) {
                    checkCommands.setChecked(false);
                  }
                }
                break;
              case 'PFormDatePicker':
              case 'PFormDateTimePicker':
              case 'PFormTimePicker':
                {
                  if (notEmpty(value)) {
                    const dateCommands = itemCommands as PFormDateValueItemCommands;
                    const format = dateCommands.getFormValueFormat();
                    const itemValue = dayjs(value, format);
                    itemCommands.setValue(itemValue.isValid() ? itemValue : null);
                  } else {
                    itemCommands.setValue(null);
                  }
                }
                break;
              case 'PFormDateRangePicker':
                {
                  const dateRangePickerCommands = itemCommands as PFormDateRangePickerCommands;
                  const fromName = dateRangePickerCommands.getFormValueFromName();
                  const toName = dateRangePickerCommands.getFormValueToName();
                  const format = dateRangePickerCommands.getFormValueFormat();

                  if (name === fromName) {
                    if (notEmpty(value)) {
                      const startValue = dayjs(value, format);
                      dateRangePickerCommands.setFromValue(startValue.isValid() ? startValue : null);
                    } else {
                      dateRangePickerCommands.setFromValue(null);
                    }
                  } else if (name === toName) {
                    if (notEmpty(value)) {
                      const endValue = dayjs(value, format);
                      dateRangePickerCommands.setToValue(endValue.isValid() ? endValue : null);
                    } else {
                      dateRangePickerCommands.setToValue(null);
                    }
                  }
                }
                break;
              case 'PFormYearRangePicker':
                {
                  const dateRangePickerCommands = itemCommands as PFormYearRangePickerCommands;
                  const fromName = dateRangePickerCommands.getFormValueFromName();
                  const toName = dateRangePickerCommands.getFormValueToName();

                  if (name === fromName) {
                    dateRangePickerCommands.setFromValue(notEmpty(value) ? Number(value) : null);
                  } else if (name === toName) {
                    dateRangePickerCommands.setToValue(notEmpty(value) ? Number(value) : null);
                  }
                }
                break;
              case 'PFormMonthPicker':
                {
                  const monthCommands = itemCommands as PFormMonthPickerCommands;
                  const yearName = monthCommands.getFormValueYearName();
                  const monthName = monthCommands.getFormValueMonthName();

                  if (name === yearName) {
                    monthCommands.setYear(notEmpty(value) ? Number(value) : null);
                  } else if (name === monthName) {
                    monthCommands.setMonth(notEmpty(value) ? Number(value) : null);
                  }
                }
                break;
              case 'PFormMonthRangePicker':
                {
                  const monthRangeCommands = itemCommands as PFormMonthRangePickerCommands;
                  const fromYearName = monthRangeCommands.getFormValueFromYearName();
                  const fromMonthName = monthRangeCommands.getFormValueFromMonthName();
                  const toYearName = monthRangeCommands.getFormValueToYearName();
                  const toMonthName = monthRangeCommands.getFormValueToMonthName();

                  if (name === fromYearName) {
                    monthRangeCommands.setFromYear(notEmpty(value) ? Number(value) : null);
                  } else if (name === fromMonthName) {
                    monthRangeCommands.setFromMonth(notEmpty(value) ? Number(value) : null);
                  } else if (name === toYearName) {
                    monthRangeCommands.setToYear(notEmpty(value) ? Number(value) : null);
                  } else if (name === toMonthName) {
                    monthRangeCommands.setToMonth(notEmpty(value) ? Number(value) : null);
                  }
                }
                break;
              default:
                commands.setValue(name, value);
                break;
            }
          }
        }
      });
      return commands.getAllFormValue();
    }
  }, [searchRef]);
  const hashToSearchValueRef = useAutoUpdateRef(hashToSearchValue);

  /********************************************************************************************************************
   * Commands
   * ******************************************************************************************************************/

  useForwardRef(
    ref,
    useMemo(
      (): PSearchListCommands<T> => ({
        reload: (page?: number) => {
          if (page != null) {
            simpleBarScrollToTop();
          }

          let finalData: PFormValueMap;
          if (lastGetDataDataRef.current) {
            finalData = { ...lastGetDataDataRef.current };
            if (page != null) {
              searchRef.current?.setValue('page', page);

              finalData.page = page;
            }
          } else {
            if (hash) {
              hashToSearchValue();
            }

            if (page != null) {
              searchRef.current?.setValue('page', page);
            }

            finalData = searchRef.current?.getAllFormValue() || {};
          }

          getData(finalData);
        },
        getLastLoadData: () => lastGetDataDataRef.current || {},
        getSearch: () => searchRef.current,
        getItems: () => listData?.items,
      }),
      [getData, hash, hashToSearchValue, listData?.items, simpleBarScrollToTop]
    )
  );

  /********************************************************************************************************************
   * hash
   * ******************************************************************************************************************/

  useEventEffect(() => {
    if (hash && location.pathname === initPathRef.current) {
      const data = hashToSearchValueRef.current();
      if (data) getDataRef.current(data);
    }
  }, [hash, location.pathname, location.hash]);

  const hashChange = useCallback(
    (params: PFormValueMap) => {
      if (onRequestHashChangeRef.current) {
        const hashes: string[] = [];
        Object.keys(params).forEach((name) => {
          const value = params[name];
          if (name === 'page') {
            if (Number(value) > 1) {
              hashes.push(`${name}=${value}`);
            }
          } else {
            if (searchRef.current) {
              const itemCommands = searchRef.current.getItem(name);

              if (itemCommands) {
                let resetValue: PFormValue | null = null;

                switch (itemCommands.getType()) {
                  case 'PFormDateRangePicker':
                  case 'PFormYearRangePicker':
                    {
                      const commands = itemCommands as PFormRangeValueItemNameCommands;
                      const itemName = itemCommands.getName();
                      const fromName = commands.getFormValueFromName();
                      const fromSuffix = commands.getFormValueFromNameSuffix();
                      const toName = commands.getFormValueToName();
                      const toSuffix = commands.getFormValueToNameSuffix();

                      if (name === fromName) {
                        resetValue = searchRef.current.getFormReset(itemName, fromSuffix);
                      } else if (name === toName) {
                        resetValue = searchRef.current.getFormReset(itemName, toSuffix);
                      }
                    }
                    break;
                  case 'PFormMonthPicker':
                    {
                      const commands = itemCommands as PFormMonthPickerCommands;
                      const itemName = commands.getName();
                      const yearName = commands.getFormValueYearName();
                      const yearSuffix = commands.getFormValueYearNameSuffix();
                      const monthName = commands.getFormValueMonthName();
                      const monthSuffix = commands.getFormValueMonthNameSuffix();

                      if (name === yearName) {
                        resetValue = searchRef.current.getFormReset(itemName, yearSuffix);
                      } else if (name === monthName) {
                        resetValue = searchRef.current.getFormReset(itemName, monthSuffix);
                      }
                    }
                    break;
                  case 'PFormMonthRangePicker':
                    {
                      const commands = itemCommands as PFormMonthRangePickerCommands;
                      const itemName = commands.getName();
                      const fromYearName = commands.getFormValueFromYearName();
                      const fromYearSuffix = commands.getFormValueFromYearNameSuffix();
                      const fromMonthName = commands.getFormValueFromMonthName();
                      const fromMonthSuffix = commands.getFormValueFromMonthNameSuffix();
                      const toYearName = commands.getFormValueToYearName();
                      const toYearSuffix = commands.getFormValueToYearNameSuffix();
                      const toMonthName = commands.getFormValueToMonthName();
                      const toMonthSuffix = commands.getFormValueToMonthNameSuffix();

                      if (name === fromYearName) {
                        resetValue = searchRef.current.getFormReset(itemName, fromYearSuffix);
                      } else if (name === fromMonthName) {
                        resetValue = searchRef.current.getFormReset(itemName, fromMonthSuffix);
                      } else if (name === toYearName) {
                        resetValue = searchRef.current.getFormReset(itemName, toYearSuffix);
                      } else if (name === toMonthName) {
                        resetValue = searchRef.current.getFormReset(itemName, toMonthSuffix);
                      }
                    }
                    break;
                  default:
                    resetValue = searchRef.current.getFormReset(name);
                    break;
                }

                if (
                  resetValue != null &&
                  !equal(resetValue, value) &&
                  value !== undefined &&
                  typeof value !== 'object'
                ) {
                  hashes.push(`${name}=${encodeURIComponent(value)}`);
                }
              }
            }
          }
        });
        const finalHash = hashes.join('&');
        if (location.hash.substring(1) === finalHash) {
          getDataRef.current(params);
        } else {
          onRequestHashChangeRef.current(hashes.join('&'));
        }
      }
    },
    [onRequestHashChangeRef, location.hash, getDataRef]
  );

  /********************************************************************************************************************
   * Event Handler
   * ******************************************************************************************************************/

  const handlePageChange = useCallback(
    (page: number) => {
      simpleBarScrollToTop();

      searchRef.current?.setValue('page', page);

      let finalData: PFormValueMap | undefined;
      if (lastGetDataDataRef.current) {
        finalData = { ...lastGetDataDataRef.current };
        finalData.page = page;
      } else {
        finalData = searchRef.current?.getAllFormValue();
      }

      if (hash) {
        hashChange(finalData || {});
      } else {
        getData(finalData || {});
      }
    },
    [simpleBarScrollToTop, hash, hashChange, getData]
  );

  const handleSearchSubmit = useCallback(
    (data: PFormValueMap) => {
      simpleBarScrollToTop();

      if (isFirstSearchSubmit) {
        setIsFirstSearchSubmit(false);
        if (!hash) {
          getData(data);
        }
      } else {
        searchRef.current?.setValue('page', 1);
        const finalData: PFormValueMap = { ...data, page: 1 };
        if (hash) {
          hashChange(finalData);
        } else {
          getData(finalData);
        }
      }
    },
    [simpleBarScrollToTop, isFirstSearchSubmit, hash, getData, hashChange]
  );

  /********************************************************************************************************************
   * Render
   * ******************************************************************************************************************/

  const finalPagingHeight = listData?.paging && listData.paging.total > 0 ? pagingHeight || 0 : 0;

  const searchView = useMemo(
    () => (
      <Grid sx={{ display: searchInfo.searchGroups ? undefined : 'none' }}>
        <PSearch
          color={color}
          {...searchInfo.props}
          ref={(commands: PSearchCommands) => {
            if (searchInfo.ref) {
              if (typeof searchInfo.ref === 'function') {
                searchInfo.ref(commands);
              } else {
                setSearchInfo((prev) => ({ ...prev, ref: { current: commands } }));
              }
            }
            searchRef.current = commands || undefined;
          }}
          autoSubmit
          onSubmit={handleSearchSubmit}
        >
          <PSearchGroup hidden>
            <PFormHidden name='page' value={1} />
          </PSearchGroup>
          {searchInfo.searchGroups}
        </PSearch>
      </Grid>
    ),
    [color, handleSearchSubmit, searchInfo]
  );

  const listView = useMemo(() => {
    const contents = (
      <Stack spacing={slotProps?.listContainer?.spacing ?? spacing} {...slotProps?.listContainer}>
        {listData?.items?.map((item, idx) => (
          <Box key={idx} {...slotProps?.listItem}>
            {onRenderItem(item, idx)}
          </Box>
        ))}
      </Stack>
    );

    const paging = listData?.paging ? (
      <Box style={{ paddingTop: 15, ...slotProps?.pagingContainer?.style }} {...slotProps?.pagingContainer}>
        <PTablePagination
          paging={listData.paging}
          align={pagingAlign === 'left' ? 'flex-start' : pagingAlign === 'center' ? 'center' : 'flex-end'}
          onChange={handlePageChange}
        />
      </Box>
    ) : null;

    return fullHeight ? (
      <div
        ref={containerHeightDetector}
        style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column' }}
      >
        <SimpleBar
          ref={simpleBarRef}
          style={{
            height: (containerHeight || 0) - (finalPagingHeight || 0) - 1,
            flex: 1,
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            marginBottom: finalPagingHeight || 0,
          }}
        >
          {contents}
        </SimpleBar>
        <div style={{ flex: 1 }} />
        <div ref={pagingHeightResizeDetector}>{paging}</div>
      </div>
    ) : (
      <div>
        {contents}
        {paging}
      </div>
    );
  }, [
    slotProps?.listContainer,
    slotProps?.pagingContainer,
    slotProps?.listItem,
    containerHeightDetector,
    listData,
    spacing,
    pagingAlign,
    handlePageChange,
    fullHeight,
    containerHeight,
    finalPagingHeight,
    pagingHeightResizeDetector,
    onRenderItem,
  ]);

  return (
    <Stack
      spacing={1}
      className={classNames('PSearchList', className)}
      style={fullHeight ? { ...initStyle, flex: 1, display: 'flex' } : initStyle}
      sx={sx}
    >
      {searchView}
      {betweenSearchListComponent && <Box>{betweenSearchListComponent}</Box>}
      {listView}
    </Stack>
  );
}

export default PSearchList;
