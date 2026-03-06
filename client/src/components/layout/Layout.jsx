import React from 'react';
import Sidebar from './Sidebar';

const Layout = ({ children }) => {
    return (
        <div className="min-h-screen pl-[56px] flex flex-col fade-in">
            <Sidebar />
            <main className="flex-1 w-full">
                {children}
            </main>
        </div>
    );
};

export default Layout;
