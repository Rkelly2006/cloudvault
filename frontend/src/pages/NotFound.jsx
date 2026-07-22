import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-screen grid place-items-center px-4 bg-mesh-light dark:bg-mesh-dark text-center">
      <div>
        <div className="text-7xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-brand-500 via-pink-500 to-amber-500">
          404
        </div>
        <p className="text-lg text-slate-600 dark:text-slate-300 mt-2">This page doesn't exist.</p>
        <Link to="/" className="btn-primary mt-6 inline-flex">
          Back home
        </Link>
      </div>
    </div>
  );
}
