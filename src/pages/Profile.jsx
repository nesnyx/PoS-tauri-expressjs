import React, { useEffect, useState } from 'react';
import { User, Mail, AtSign, Calendar, Lock, LogOut } from 'lucide-react';
import { getMe,reportsSummary } from '../api';

const Profile = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editMode, setEditMode] = useState(false);

    // Mock API call - sesuaikan dengan getMe() mu
    const fetchUser = async () => {
        setLoading(true);
        try {
            
           const data = await getMe(localStorage.getItem("token"));
            setUser(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUser();
    }, []);

    const formatDate = (timestamp) => {
        return new Date(timestamp * 1000).toLocaleDateString('id-ID', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getInitials = (username) => {
        return username ? username.charAt(0).toUpperCase() : '?';
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-6">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-6">
                <div className="text-center">
                    <p className="text-gray-600 text-lg">Data pengguna tidak ditemukan</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
            <div className="max-w-2xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">Profil Pengguna</h1>
                    <p className="text-gray-600">Kelola informasi akun dan preferensi Anda dengan aman</p>
                </div>

                {/* Main Card */}
                <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100">
                    {/* Profile Header Section */}
                    <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-8 py-12">
                        <div className="flex items-center gap-6">
                            <div className="w-24 h-24 rounded-full bg-white flex items-center justify-center text-3xl font-bold text-blue-600 shadow-lg">
                                {getInitials(user.username)}
                            </div>
                            <div>
                                <h2 className="text-3xl font-bold text-white mb-1">{user.username}</h2>
                                <p className="text-blue-100">ID: #{user.id}</p>
                            </div>
                        </div>
                    </div>

                    {/* Info Section */}
                    <div className="px-8 py-8">
                        <div className="grid gap-6">
                            {/* Email */}
                            <div className="flex items-start gap-4 pb-6 border-b border-gray-100">
                                <div className="mt-1 p-3 bg-blue-50 rounded-lg">
                                    <Mail className="w-6 h-6 text-blue-600" />
                                </div>
                                <div className="flex-1">
                                    <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Email</label>
                                    <p className="text-lg text-gray-900 mt-1">{user.email}</p>
                                </div>
                            </div>

                            {/* Username */}
                            <div className="flex items-start gap-4 pb-6 border-b border-gray-100">
                                <div className="mt-1 p-3 bg-green-50 rounded-lg">
                                    <AtSign className="w-6 h-6 text-green-600" />
                                </div>
                                <div className="flex-1">
                                    <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Username</label>
                                    <p className="text-lg text-gray-900 mt-1">@{user.username}</p>
                                </div>
                            </div>

                            {/* Token Info */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                                {/* Created At */}
                                <div className="flex items-start gap-4">
                                    <div className="mt-1 p-3 bg-purple-50 rounded-lg">
                                        <Calendar className="w-6 h-6 text-purple-600" />
                                    </div>
                                    <div className="flex-1">
                                        <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Login Sejak</label>
                                        <p className="text-sm text-gray-900 mt-1">{formatDate(user.iat)}</p>
                                    </div>
                                </div>

                                {/* Expires At */}
                                <div className="flex items-start gap-4">
                                    <div className="mt-1 p-3 bg-orange-50 rounded-lg">
                                        <Lock className="w-6 h-6 text-orange-600" />
                                    </div>
                                    <div className="flex-1">
                                        <label className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Token Berlaku Hingga</label>
                                        <p className="text-sm text-gray-900 mt-1">{formatDate(user.exp)}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>


                </div>


            </div>
        </div>
    );
};

export default Profile;