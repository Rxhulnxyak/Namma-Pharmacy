import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const AppLayout: React.FC = () => {
  return (
    <div className="flex min-h-screen">
      <div className="bg-orb-1 bg-orb"></div>
      <div className="bg-orb-2 bg-orb"></div>
      
      <Sidebar />
      
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar />
        <main className="flex-1 p-8 overflow-y-auto animate-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
