import { type PSearchListSearchInfo, type PSearchListProps } from './PSearchList.types';

export const getSearchInfo = (search: PSearchListProps['search']) => {
  const searchInfo: PSearchListSearchInfo = {};
  if (search) {
    const { ref, searchGroups, ...props } = search;
    searchInfo.ref = ref;
    searchInfo.searchGroups = searchGroups;
    searchInfo.props = props;
  }
  return searchInfo;
};
