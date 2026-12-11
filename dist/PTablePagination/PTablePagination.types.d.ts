import { type AllSystemCSSProperties } from '@mui/system';
import { type PTableCommonSxProps } from '../@types';
export interface PTablePaging {
    current_page: number;
    per_page: number;
    last_page: number;
    total: number;
}
export interface PTablePaginationProps extends Pick<PTableCommonSxProps, 'className' | 'style' | 'sx'> {
    paging: PTablePaging;
    align?: AllSystemCSSProperties['alignItems'];
    onChange?: (page: number) => void;
}
