import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import WavyBackdrop from './WavyBackdrop';
import UploadProgressWidget from '../files/UploadProgressWidget';

export default function AppLayout() {
  return (
    <div className="relative min-h-screen bg-app-light dark:bg-app-dark">
      <WavyBackdrop />

      <div className="relative flex">
        <Sidebar />
        <div className="flex-1 min-w-0 min-h-screen flex flex-col lg:pl-60">
          <Topbar />
          <motion.main
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-2"
          >
            <Outlet />
          </motion.main>
        </div>
      </div>

      <UploadProgressWidget />
    </div>
  );
}
