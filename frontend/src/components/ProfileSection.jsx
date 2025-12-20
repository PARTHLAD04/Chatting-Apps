import { useEffect, useState } from 'react';
import { getMe } from '../api/axios';

export default function ProfileSection() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [status, setStatus] = useState('Online');

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setIsLoading(true);
    try {
      const res = await getMe();
      setUser(res.data.res);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditProfile = () => {
    setIsEditing(!isEditing);
    // In a real app, you would open a modal or navigate to edit page
    console.log('Edit profile clicked');
  };

  const handleStatusChange = (newStatus) => {
    setStatus(newStatus);
    // In a real app, you would update this via API
  };

  // Get initials for avatar fallback
  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Generate gradient based on name for consistent avatar colors
  const getAvatarColor = (name) => {
    const colors = [
      'bg-gradient-to-br from-blue-500 to-blue-600',
      'bg-gradient-to-br from-green-500 to-green-600',
      'bg-gradient-to-br from-purple-500 to-purple-600',
      'bg-gradient-to-br from-pink-500 to-pink-600',
      'bg-gradient-to-br from-orange-500 to-orange-600',
      'bg-gradient-to-br from-teal-500 to-teal-600',
    ];
    const index = name?.charCodeAt(0) % colors.length || 0;
    return colors[index];
  };

  if (isLoading) {
    return (
      <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
        <div className="flex flex-col items-center">
          <div className="w-24 h-24 rounded-full bg-gray-200 animate-pulse mb-4"></div>
          <div className="h-4 w-40 bg-gray-200 animate-pulse rounded mb-2"></div>
          <div className="h-3 w-32 bg-gray-200 animate-pulse rounded"></div>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="relative p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white group">
      {/* Edit Profile Button */}
      <button
        onClick={handleEditProfile}
        className="absolute top-4 right-4 p-2 bg-white/80 hover:bg-white text-gray-600 hover:text-green-600 rounded-full shadow-sm hover:shadow-md transition-all duration-200 opacity-0 group-hover:opacity-100"
        title="Edit profile"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
      </button>

      {/* Profile Avatar */}
      <div className="flex flex-col items-center mb-4">
        <div className="relative mb-4">
          <div className={`w-24 h-24 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-lg overflow-hidden border-4 border-white ${getAvatarColor(user.name)}`}>
            {user.avatar ? (
              <img 
                src={user.avatar} 
                alt={user.name} 
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.parentElement.textContent = getInitials(user.name);
                }}
              />
            ) : (
              getInitials(user.name)
            )}
          </div>
          
          {/* Status Indicator */}
          <div className="absolute bottom-2 right-2">
            <div className="relative">
              <div className={`w-5 h-5 rounded-full border-2 border-white ${
                status === 'Online' ? 'bg-green-500' :
                status === 'Away' ? 'bg-yellow-500' :
                status === 'Busy' ? 'bg-red-500' : 'bg-gray-500'
              }`}></div>
              {status === 'Online' && (
                <div className="absolute inset-0 rounded-full bg-green-500 animate-ping opacity-75"></div>
              )}
            </div>
          </div>
          
          {/* Active Status Badge */}
          <div className="absolute -top-1 left-1/2 transform -translate-x-1/2">
            <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full shadow-sm">
              {status}
            </span>
          </div>
        </div>

        {/* User Info */}
        <div className="text-center">
          <h3 className="text-xl font-bold text-gray-800 mb-1">{user.name}</h3>
          <p className="text-gray-600 text-sm mb-3">{user.email}</p>
          
          {/* Profile Stats */}
          <div className="flex items-center justify-center space-x-4 mb-4">
            <div className="text-center">
              <div className="text-lg font-bold text-gray-800">24</div>
              <div className="text-xs text-gray-500">Chats</div>
            </div>
            <div className="w-px h-6 bg-gray-300"></div>
            <div className="text-center">
              <div className="text-lg font-bold text-gray-800">128</div>
              <div className="text-xs text-gray-500">Messages</div>
            </div>
            <div className="w-px h-6 bg-gray-300"></div>
            <div className="text-center">
              <div className="text-lg font-bold text-gray-800">15</div>
              <div className="text-xs text-gray-500">Groups</div>
            </div>
          </div>
        </div>
      </div>

      {/* Status Selector */}
      <div className="mb-4">
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
          Status
        </label>
        <div className="flex space-x-2">
          {['Online', 'Away', 'Busy', 'Offline'].map((statusOption) => (
            <button
              key={statusOption}
              onClick={() => handleStatusChange(statusOption)}
              className={`flex-1 py-2 px-3 text-xs font-medium rounded-lg transition-all duration-200 ${
                status === statusOption
                  ? 'bg-green-100 text-green-800 border border-green-300 shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200 border border-gray-200'
              }`}
            >
              {statusOption}
            </button>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => console.log('View profile')}
          className="flex items-center justify-center py-2 px-4 bg-white border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 text-sm"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          View Profile
        </button>
        <button
          onClick={() => console.log('Settings')}
          className="flex items-center justify-center py-2 px-4 bg-white border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 text-sm"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          Settings
        </button>
      </div>

      {/* Last Active */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>Last active:</span>
          <span className="font-medium">Just now</span>
        </div>
        <div className="flex items-center justify-between text-xs text-gray-500 mt-1">
          <span>Member since:</span>
          <span className="font-medium">{new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
        </div>
      </div>
    </div>
  );
}