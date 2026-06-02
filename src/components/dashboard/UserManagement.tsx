'use client';

import { useState } from 'react';
import Image from 'next/image';
import UserFormModal from './UserFormModal';
import LoadingSpinner from '../LoadingSpinner';
import { decodeImageUrl } from '@/utils/imageUtils';

interface User {
  _id: string;
  username: string;
  fullName?: string;
  role: string;
  profilePhoto?: string;
  password?: string; // Optional for editing
}

interface UserManagementProps {
  users: User[];
  loading: boolean;
  onCreateUser: (userData: any) => Promise<void>;
  onUpdateUser: (userData: any) => Promise<void>;
  onDeleteUser: (userId: string) => Promise<void>;
  showUserForm: boolean;
  onToggleUserForm: () => void;
}

const UserManagement: React.FC<UserManagementProps> = ({ 
  users, 
  loading, 
  onCreateUser, 
  onUpdateUser,
  onDeleteUser,
  showUserForm,
  onToggleUserForm
}) => {
  const [formLoading, setFormLoading] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [showEditForm, setShowEditForm] = useState(false);
  const [newUser, setNewUser] = useState({
    username: '',
    password: '',
    role: '',
    fullName: '',
    profilePhoto: ''
  });

  const handleCreateUser = async (userData: any) => {
    setFormLoading(true);
    try {
      await onCreateUser(userData);
      setNewUser({
        username: '',
        password: '',
        role: '',
        fullName: '',
        profilePhoto: ''
      });
    } finally {
      setFormLoading(false);
    }
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setShowEditForm(true);
  };

  const handleUpdateUser = async (userData: any) => {
    setFormLoading(true);
    try {
      await onUpdateUser(userData);
      setShowEditForm(false);
      setEditingUser(null);
    } finally {
      setFormLoading(false);
    }
  };

  const handleCloseEditForm = () => {
    setShowEditForm(false);
    setEditingUser(null);
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-red-500/20 text-red-300';
      case 'sous admin':
        return 'bg-orange-500/20 text-orange-300';
      case 'employer':
        return 'bg-blue-500/20 text-blue-300';
      default:
        return 'bg-gray-500/20 text-gray-300';
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'admin':
        return 'مدير';
      case 'sous admin':
        return 'مدير مساعد';
      case 'employer':
        return 'موظف';
      default:
        return 'دور غير معروف';
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6 gap-4">
        <h2 className="text-xl sm:text-2xl font-bold text-white">👥 المستخدمين</h2>
        <button
          onClick={onToggleUserForm}
          className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-4 py-2 rounded-xl hover:from-blue-600 hover:to-purple-600 transition-all duration-200 transform hover:scale-105 w-full sm:w-auto text-sm sm:text-base"
        >
          ➕ إضافة مستخدم جديد
        </button>
      </div>
      
      {loading ? (
        <LoadingSpinner size="medium" text="جاري تحميل المستخدمين..." />
      ) : users.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-white/50 mb-4">
            <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
            </svg>
          </div>
          <p className="text-white/50 text-lg mb-4">لا يوجد مستخدمين حالياً</p>
          <p className="text-white/30 text-sm">ستظهر المستخدمين هنا عند إضافتهم</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-white">
            <thead>
              <tr className="border-b border-white/20">
                <th className="text-right p-3 text-white/80 font-medium">المستخدم</th>
                <th className="text-right p-3 text-white/80 font-medium">الدور</th>
                <th className="text-right p-3 text-white/80 font-medium">الحالة</th>
                <th className="text-right p-3 text-white/80 font-medium">الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id} className="border-b border-white/10 hover:bg-white/5 transition-colors">
                  <td className="p-3">
                    <div className="flex items-center space-x-3 space-x-reverse">
                      {user.profilePhoto ? (
                        <Image 
                          src={decodeImageUrl(user.profilePhoto)} 
                          alt={user.username}
                          width={40}
                          height={40}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 bg-gradient-to-br mx-2 from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold">
                          {user.username?.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <div className="font-medium text-white">{user.username}</div>
                        <div className="text-xs text-white/50">{user.fullName || 'لا يوجد اسم كامل'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-lg text-xs ${getRoleBadgeColor(user.role)}`}>
                      {getRoleLabel(user.role)}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className="px-2 py-1 rounded-lg text-xs bg-green-500/20 text-green-300">
                      نشط
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex space-x-2 space-x-reverse">
                      <button
                        onClick={() => handleEditUser(user)}
                        className="text-blue-400 hover:text-blue-300 transition-colors duration-200"
                        title="تعديل"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => onDeleteUser(user._id)}
                        className="text-red-400 hover:text-red-300 transition-colors duration-200"
                        title="حذف"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* User Form Modal - Create */}
      <UserFormModal
        show={showUserForm}
        onClose={onToggleUserForm}
        onSubmit={handleCreateUser}
        loading={formLoading}
        initialData={newUser}
      />
      
      {/* User Form Modal - Edit */}
      <UserFormModal
        show={showEditForm}
        onClose={handleCloseEditForm}
        onSubmit={handleUpdateUser}
        loading={formLoading}
        isEdit={true}
        initialData={{
          _id: editingUser?._id || '',
          username: editingUser?.username || '',
          password: editingUser?.password || '',
          role: editingUser?.role || '',
          fullName: editingUser?.fullName || '',
          profilePhoto: editingUser?.profilePhoto || ''
        }}
      />
    </div>
  );
};

export default UserManagement;
