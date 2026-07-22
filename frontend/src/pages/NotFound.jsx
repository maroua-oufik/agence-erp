import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="h-screen flex flex-col items-center justify-center text-center px-4">
      <h1 className="text-5xl font-bold text-primary-600 mb-4">404</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-6">Page introuvable</p>
      <Link to="/" className="px-4 py-2 rounded-lg bg-primary-600 text-white text-sm font-medium">
        Retour au tableau de bord
      </Link>
    </div>
  );
}
