'use client';

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UserManagement } from './user-management';
import { DrinkManagement } from './drink-management';
import { StatsOverview } from './stats-overview';
import { ResetStats } from './reset-stats';

export function AdminDashboard() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="page-title">Admin</h2>
        <p className="page-subtitle">Manage users, drinks and stats</p>
      </div>

      <Tabs defaultValue="drinks" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="drinks">Drinks</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="stats">Stats</TabsTrigger>
          <TabsTrigger value="reset">Reset</TabsTrigger>
        </TabsList>
        <TabsContent value="users" className="mt-4">
          <UserManagement />
        </TabsContent>
        <TabsContent value="drinks" className="mt-4">
          <DrinkManagement />
        </TabsContent>
        <TabsContent value="stats" className="mt-4">
          <StatsOverview />
        </TabsContent>
        <TabsContent value="reset" className="mt-4">
          <ResetStats />
        </TabsContent>
      </Tabs>
    </div>
  );
}