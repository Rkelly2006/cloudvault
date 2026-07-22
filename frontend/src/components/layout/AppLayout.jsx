import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { motion } from 'framer-motion';

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 bg-mesh-light dark:bg-mesh-dark">
      <div className="flex">
        <Sidebar />
        <div className="flex-1 min-h-screen flex flex-col lg:pl-72">
          <Topbar />
          <motion.main
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="flex-1 px-4 sm:px-6 lg:px-10 py-6"
          >
            <Outlet />
          </motion.main>
        </div>
      </div>
    </div>
  );
}
