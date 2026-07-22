import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user } = useAuth();

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Mon profil</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Informations de votre compte</p>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6 space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-primary-600 text-white flex items-center justify-center text-xl font-medium">
            {user?.prenom?.[0]}
            {user?.nom?.[0]}
          </div>
          <div>
            <p className="font-medium text-lg">
              {user?.prenom} {user?.nom}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{user?.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-100 dark:border-gray-800">
          <div>
            <p className="text-xs text-gray-400 mb-1">Rôle</p>
            <p className="font-medium capitalize">{user?.role === 'admin' ? 'Administrateur' : 'Employé'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
