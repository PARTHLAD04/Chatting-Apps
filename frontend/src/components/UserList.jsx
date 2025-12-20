import { useEffect, useState, useRef } from "react";
import { getAllUsers } from "../api/axios";

export default function UserList({ onUserSelect }) {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [onlineStatus, setOnlineStatus] = useState({}); // Track online status
  const loggedUser = JSON.parse(localStorage.getItem("user"));

  // Mock online status - in real app, this would come from socket
  const getMockOnlineStatus = (userId) => {
    const statuses = ['online', 'away', 'offline'];
    const index = userId.charCodeAt(0) % statuses.length;
    return statuses[index];
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === "") {
      setFilteredUsers(users);
    } else {
      const filtered = users.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredUsers(filtered);
    }
  }, [searchTerm, users]);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const res = await getAllUsers();
      const filtered = res.data.filter((u) => u._id !== loggedUser._id);
      
      // Initialize online status
      const statusMap = {};
      filtered.forEach(user => {
        statusMap[user._id] = getMockOnlineStatus(user._id);
      });
      setOnlineStatus(statusMap);
      
      setUsers(filtered);
      setFilteredUsers(filtered);
    } catch (err) {
      console.error("Failed to fetch users", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUserClick = (user) => {
    setSelectedUserId(user._id);
    onUserSelect(user);
  };

  // Get initials for avatar
  const getInitials = (name) => {
    return name
      .split(" ")
      .map(word => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  // Get avatar color based on user name
  const getAvatarColor = (name) => {
    const colors = [
      "bg-gradient-to-br from-blue-500 to-blue-600",
      "bg-gradient-to-br from-green-500 to-green-600",
      "bg-gradient-to-br from-purple-500 to-purple-600",
      "bg-gradient-to-br from-pink-500 to-pink-600",
      "bg-gradient-to-br from-orange-500 to-orange-600",
      "bg-gradient-to-br from-teal-500 to-teal-600",
    ];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'away': return 'bg-yellow-500';
      case 'offline': return 'bg-gray-400';
      default: return 'bg-gray-400';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'online': return 'Online';
      case 'away': return 'Away';
      case 'offline': return 'Offline';
      default: return 'Offline';
    }
  };

  const clearSearch = () => {
    setSearchTerm("");
  };

  return (
    <div className="flex flex-col h-full">
      {/* Search Header */}
      <div className="p-4 border-b border-gray-200 bg-white">
        <div className="mb-4">
          <h3 className="text-lg font-bold text-gray-800">All Users</h3>
          <p className="text-sm text-gray-500">Connect with other users</p>
        </div>
        
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-all duration-200"
            placeholder="Search users by name or email..."
          />
          {searchTerm && (
            <button
              onClick={clearSearch}
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
            >
              <svg className="h-5 w-5 text-gray-400 hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Stats */}
        <div className="flex items-center justify-between mt-3 text-sm">
          <span className="text-gray-600">
            <span className="font-semibold">{filteredUsers.length}</span> users
            {searchTerm && ` matching "${searchTerm}"`}
          </span>
          <button
            onClick={fetchUsers}
            disabled={isLoading}
            className="text-blue-600 hover:text-blue-800 font-medium text-sm flex items-center"
          >
            <svg 
              className={`w-4 h-4 mr-1 ${isLoading ? 'animate-spin' : ''}`} 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
        </div>
      </div>

      {/* Users List */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          // Loading State
          <div className="flex flex-col items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
            <p className="text-gray-600 font-medium">Loading users...</p>
            <p className="text-gray-400 text-sm mt-1">Please wait a moment</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          // Empty State
          <div className="flex flex-col items-center justify-center py-12 px-4">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-6.197a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
            {searchTerm ? (
              <>
                <h3 className="text-lg font-bold text-gray-800 mb-2">No users found</h3>
                <p className="text-gray-600 text-center mb-4">
                  No users match "{searchTerm}". Try a different search term.
                </p>
                <button
                  onClick={clearSearch}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 font-medium"
                >
                  Clear Search
                </button>
              </>
            ) : (
              <>
                <h3 className="text-lg font-bold text-gray-800 mb-2">No users available</h3>
                <p className="text-gray-600 text-center">
                  No other users found in the system.
                </p>
              </>
            )}
          </div>
        ) : (
          // Users List
          <div className="divide-y divide-gray-100">
            {filteredUsers.map((user) => {
              const isSelected = selectedUserId === user._id;
              const status = onlineStatus[user._id] || 'offline';
              
              return (
                <div
                  key={user._id}
                  onClick={() => handleUserClick(user)}
                  className={`
                    flex items-center px-4 py-3 cursor-pointer transition-all duration-200
                    hover:bg-gray-50 active:bg-gray-100 border-l-4
                    ${isSelected 
                      ? 'border-l-blue-500 bg-blue-50 hover:bg-blue-50' 
                      : 'border-l-transparent'
                    }
                  `}
                >
                  {/* User Avatar */}
                  <div className="relative flex-shrink-0">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold shadow-sm ${getAvatarColor(user.name)}`}>
                      {getInitials(user.name)}
                    </div>
                    
                    {/* Online Status Indicator */}
                    <div className={`absolute bottom-0 right-0 w-3 h-3 ${getStatusColor(status)} border-2 border-white rounded-full ${status === 'online' ? 'animate-pulse' : ''}`}></div>
                  </div>

                  {/* User Info */}
                  <div className="ml-4 flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-semibold text-gray-800 truncate">
                        {user.name}
                      </h3>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        status === 'online' ? 'bg-green-100 text-green-800' :
                        status === 'away' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {getStatusText(status)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 truncate">
                      {user.email}
                    </p>
                    
                    {/* User Details */}
                    <div className="flex items-center mt-2">
                      <div className="flex items-center text-xs text-gray-500 mr-4">
                        <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                        </svg>
                        <span>User</span>
                      </div>
                      <div className="flex items-center text-xs text-gray-500">
                        <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                        </svg>
                        <span>Joined recently</span>
                      </div>
                    </div>
                  </div>

                  {/* Selection Indicator */}
                  <div className="ml-2">
                    {isSelected ? (
                      <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                    ) : (
                      <svg 
                        className="w-5 h-5 text-gray-400" 
                        fill="none" 
                        stroke="currentColor" 
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                      </svg>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      {!isLoading && filteredUsers.length > 0 && (
        <div className="p-3 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center space-x-4">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-1.5"></div>
                <span className="text-gray-600">Online</span>
              </div>
              <div className="flex items-center">
                <div className="w-2 h-2 bg-yellow-500 rounded-full mr-1.5"></div>
                <span className="text-gray-600">Away</span>
              </div>
              <div className="flex items-center">
                <div className="w-2 h-2 bg-gray-400 rounded-full mr-1.5"></div>
                <span className="text-gray-600">Offline</span>
              </div>
            </div>
            <span className="text-gray-500">
              Click any user to connect
            </span>
          </div>
        </div>
      )}
    </div>
  );
}