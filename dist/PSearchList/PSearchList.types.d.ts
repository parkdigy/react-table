import React from 'react';
import { type PFormValueMap, type PSearchCommands, type PSearchProps } from '@pdg/react-form';
import { type ReactNode } from 'react';
import { type PTableCommonSxProps } from '../@types';
import type { BoxProps, StackProps } from '@mui/material';
export interface PSearchListSearchInfo {
    ref?: PSearchListSearchProps['ref'];
    searchGroups?: PSearchListSearchProps['searchGroups'];
    props?: Omit<PSearchListSearchProps, 'ref' | 'searchGroups'>;
}
export interface PSearchListPaging {
    current_page: number;
    per_page: number;
    last_page: number;
    total: number;
}
export interface PSearchListItem {
    [key: string]: any;
}
export interface PSearchListData<T extends PSearchListItem = PSearchListItem> {
    items: T[];
    paging?: PSearchListPaging;
}
export interface PSearchListSearchProps extends Omit<PSearchProps, 'ref' | 'color' | 'autoSubmit' | 'onSubmit'> {
    ref?: React.Ref<PSearchCommands>;
    searchGroups?: ReactNode;
}
export interface PSearchListProps<T extends PSearchListItem = PSearchListItem> extends PTableCommonSxProps {
    ref?: React.Ref<PSearchListCommands<T>>;
    color?: PSearchProps['color'];
    hash?: boolean;
    fullHeight?: boolean;
    search?: PSearchListSearchProps;
    items?: T[];
    spacing?: StackProps['spacing'];
    paging?: PSearchListPaging;
    pagingAlign?: 'left' | 'center' | 'right';
    slotProps?: {
        listContainer?: StackProps;
        listItem?: BoxProps;
        pagingContainer?: BoxProps;
    };
    betweenSearchListComponent?: ReactNode;
    onGetData?(data: PFormValueMap): Promise<PSearchListData<T>>;
    onRenderItem(item: T, index: number): ReactNode;
    onRequestHashChange?: (hash: string) => void;
}
export interface PSearchListCommands<T extends PSearchListItem = PSearchListItem> {
    reload: (page?: number) => void;
    getLastLoadData: () => PFormValueMap;
    getSearch: () => PSearchCommands | undefined;
    getItems: () => T[] | undefined;
}
