import React from 'react';
import { Routes, Route, Navigate } from 'react-router';
import { Home, Table, SearchTable, InfoTable, SearchList } from '@comp';

const RootRoutes = () => {
  const rootPath = env.isProduction ? `/${env.name}/` : '/';

  const basicRoutes = (
    <>
      <Route path='/' element={<Home />} />
      <Route path='/table' element={<Table />} />
      <Route path='/search_table' element={<SearchTable />} />
      <Route path='/search_list' element={<SearchList />} />
      <Route path='/info_table' element={<InfoTable />} />
      <Route path='*' element={<Navigate to={rootPath} />} />
    </>
  );

  return (
    <Routes>
      <Route path={`${rootPath}*`} element={<Routes>{basicRoutes}</Routes>} />
      <Route path='*' element={<Navigate to={rootPath} />} />
    </Routes>
  );
};

export default RootRoutes;
