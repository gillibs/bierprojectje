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
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">Manage users, drinks, and stats</p>
      </div>

      <Tabs defaultValue="users" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="drinks">Drinks</TabsTrigger>
          <TabsTrigger value="stats">Stats</TabsTrigger>
          <TabsTrigger value="reset">Reset</TabsTrigger>
        </TabsList>
        <TabsContent value="users">
          <UserManagement />
        </TabsContent>
        <TabsContent value="drinks">
          <DrinkManagement />
        </TabsContent>
        <TabsContent value="stats">
          <StatsOverview />
        </TabsContent>
        <TabsContent value="reset">
          <ResetStats />
        </TabsContent>
      </Tabs>
    </div>
  );
}