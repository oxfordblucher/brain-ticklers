import { Outlet } from 'react-router';
import Sidebar from '../components/Sidebar';
import { useState } from 'react';

export default function Dashboard() {
  return (
    <>
      <Sidebar shown={true} />
      <Outlet />
    </>
  )
}