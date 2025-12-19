import React, { useState } from 'react';
import Layout from '../components/layout/Layout';
import StatsCards from '../components/dashboard/StatsCards';
import SalesChart from '../components/dashboard/SalesChart';
import CategoryPie from '../components/dashboard/CategoryPie';
import TopProductsTable from '../components/dashboard/TopProductsTable';

const Dashboard = () => {
    return (
        <div>
            <StatsCards />
            <div className="grid grid-cols-2 gap-6">
                <div className="col-span-2">
                    <SalesChart />
                </div>
                {/* <CategoryPie /> */}
            </div>
            <TopProductsTable />
        </div>
    );
};

export default Dashboard;