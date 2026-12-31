import React from 'react';
import { type PSearchListProps as Props, type PSearchListItem } from './PSearchList.types';
declare function PSearchList<T extends PSearchListItem = PSearchListItem>({ ref, className, style: initStyle, sx, color, hash, fullHeight, search, betweenSearchListComponent, items, paging, pagingAlign, spacing, slotProps, onGetData, onRenderItem, onRequestHashChange, }: Props<T>): React.JSX.Element;
export default PSearchList;
