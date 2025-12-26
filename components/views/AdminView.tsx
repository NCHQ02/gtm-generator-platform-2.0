
import React, { useEffect, useState } from 'react';
import { collection, getDocs, setDoc, doc } from 'firebase/firestore';
import { initializeApp, deleteApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { firestore, firebaseConfig } from '../../services/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { UserProfile, UserRole } from '../../lib/types';
import { useToast } from '../../lib/toast';
import { 
    Users, 
    UserPlus, 
    Shield, 
    Loader2, 
    Check, 
    X,
    BarChart,
    AlertTriangle,
    Ban,
    Info,
    Lock,
    Unlock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const MotionDiv = motion.div as any;

export const AdminView: React.FC = () => {
    const { userProfile } = useAuth();
    const { addToast } = useToast();
    
    const [users, setUsers] = useState<UserProfile[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);

    // Modal State
    const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
    const [isProcessingAction, setIsProcessingAction] = useState(false);

    // Form State
    const [newUserEmail, setNewUserEmail] = useState("");
    const [newUserPass, setNewUserPass] = useState("");
    const [newUserRole, setNewUserRole] = useState<UserRole>('trial');

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const querySnapshot = await getDocs(collection(firestore, "users"));
            const fetchedUsers: UserProfile[] = [];
            querySnapshot.forEach((doc) => {
                fetchedUsers.push(doc.data() as UserProfile);
            });
            // Sort: Banned users last (or first depending on preference), then by email
            fetchedUsers.sort((a, b) => {
                if (a.isBanned && !b.isBanned) return -1; // Banned first
                if (!a.isBanned && b.isBanned) return 1;
                return a.email.localeCompare(b.email);
            });
            setUsers(fetchedUsers);
        } catch (e: any) {
            console.error("Fetch Error:", e);
            let msg = "Could not fetch user list.";
            if (e.code === 'permission-denied') {
                msg = "Permission Denied: Please check Firestore Rules.";
            }
            addToast({ type: 'error', title: 'Fetch Error', message: msg });
        } finally {
            setLoading(false);
        }
    };

    const handleCreateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newUserEmail || !newUserPass) return;

        setIsCreating(true);
        let secondaryApp: any = null;

        try {
            secondaryApp = initializeApp(firebaseConfig, "SecondaryApp");
            const secondaryAuth = getAuth(secondaryApp);

            const userCredential = await createUserWithEmailAndPassword(secondaryAuth, newUserEmail, newUserPass);
            const user = userCredential.user;

            const newUserProfile: UserProfile = {
                uid: user.uid,
                email: user.email || newUserEmail,
                role: newUserRole,
                isBanned: false,
                createdAt: new Date().toISOString(),
                limits: {
                    maxProjects: newUserRole === 'trial' ? 5 : -1
                },
                usage: {
                    projectsCount: 0
                }
            };

            await setDoc(doc(firestore, "users", user.uid), newUserProfile);
            await signOut(secondaryAuth);
            
            addToast({ type: 'success', title: 'User Created', message: `Successfully created ${newUserEmail}` });
            
            setNewUserEmail("");
            setNewUserPass("");
            setNewUserRole('trial');
            fetchUsers();

        } catch (error: any) {
            console.error("Creation Error:", error);
            addToast({ type: 'error', title: "Creation Failed", message: error.message });
        } finally {
            if (secondaryApp) await deleteApp(secondaryApp);
            setIsCreating(false);
        }
    };

    // --- BAN / UNBAN LOGIC ---
    const toggleBanStatus = async () => {
        if (!selectedUser) return;
        setIsProcessingAction(true);
        
        try {
            const newStatus = !selectedUser.isBanned;
            
            // Update Firestore only (Soft Ban)
            await setDoc(doc(firestore, "users", selectedUser.uid), { isBanned: newStatus }, { merge: true });
            
            // Update locally
            setUsers(prev => prev.map(u => u.uid === selectedUser.uid ? { ...u, isBanned: newStatus } : u));

            addToast({ 
                type: newStatus ? 'warning' : 'success', 
                title: newStatus ? 'User Banned' : 'User Unbanned', 
                message: newStatus ? 'User access has been revoked.' : 'User access restored.' 
            });

        } catch (e: any) {
            addToast({ type: 'error', title: 'Error', message: e.message || 'Could not update user status.' });
        } finally {
            setIsProcessingAction(false);
            setSelectedUser(null);
        }
    };

    const handleRoleUpdate = async (uid: string, newRole: UserRole) => {
        try {
            const limits = { maxProjects: newRole === 'trial' ? 5 : -1 };
            await setDoc(doc(firestore, "users", uid), { role: newRole, limits }, { merge: true });
            addToast({ type: 'success', title: 'Updated', message: `Role updated to ${newRole}` });
            fetchUsers(); // Refresh to ensure sync
        } catch (e) {
            addToast({ type: 'error', title: 'Error', message: 'Update failed.' });
        }
    }

    if (userProfile?.role !== 'admin') {
        return (
            <div className="h-full flex items-center justify-center bg-bauhaus-bg">
                <div className="text-center p-12 bg-white border-4 border-bauhaus-red shadow-hard">
                    <AlertTriangle className="w-16 h-16 text-bauhaus-red mx-auto mb-4" />
                    <h2 className="text-3xl font-black uppercase text-bauhaus-black mb-2">Access Denied</h2>
                    <p className="text-gray-500 font-medium">You do not have permission to access the Admin Panel.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="h-full overflow-y-auto bg-bauhaus-bg p-8 md:p-12 relative">
            <div className="max-w-7xl mx-auto">
                
                {/* Header */}
                <div className="flex items-center gap-4 mb-12 border-b-4 border-bauhaus-black pb-6">
                    <div className="bg-bauhaus-black text-white p-3 shadow-hard-sm">
                        <Shield className="w-8 h-8" />
                    </div>
                    <div>
                        <h1 className="text-5xl font-black uppercase tracking-tighter text-bauhaus-black leading-none">Admin Panel</h1>
                        <p className="font-medium text-gray-500 mt-2">User Management & System Controls</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* LEFT: CREATE USER FORM */}
                    <div className="lg:col-span-1">
                        <div className="bg-white border-4 border-bauhaus-black shadow-hard p-6 sticky top-8">
                            <h3 className="text-xl font-black uppercase mb-6 flex items-center gap-2 border-b-2 border-gray-100 pb-2">
                                <UserPlus className="w-5 h-5 text-bauhaus-blue" />
                                Create User
                            </h3>
                            
                            <form onSubmit={handleCreateUser} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold uppercase mb-1">Email</label>
                                    <input 
                                        type="email" 
                                        required
                                        className="w-full border-2 border-bauhaus-black p-3 font-bold text-sm focus:bg-blue-50 focus:outline-none"
                                        value={newUserEmail}
                                        onChange={e => setNewUserEmail(e.target.value)}
                                        placeholder="user@company.com"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase mb-1">Password</label>
                                    <input 
                                        type="password" 
                                        required
                                        className="w-full border-2 border-bauhaus-black p-3 font-bold text-sm focus:bg-blue-50 focus:outline-none"
                                        value={newUserPass}
                                        onChange={e => setNewUserPass(e.target.value)}
                                        placeholder="••••••••"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase mb-1">Role</label>
                                    <div className="flex gap-2">
                                        {(['trial', 'user', 'admin'] as UserRole[]).map(r => (
                                            <button
                                                key={r}
                                                type="button"
                                                onClick={() => setNewUserRole(r)}
                                                className={`
                                                    flex-1 py-2 text-xs font-bold uppercase border-2 transition-all
                                                    ${newUserRole === r 
                                                        ? 'bg-bauhaus-black text-white border-bauhaus-black' 
                                                        : 'bg-white text-gray-500 border-gray-200 hover:border-gray-400'}
                                                `}
                                            >
                                                {r}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="pt-4 mt-2">
                                    <button 
                                        type="submit" 
                                        disabled={isCreating}
                                        className="w-full bg-bauhaus-blue text-white py-3 font-black uppercase tracking-wider border-2 border-bauhaus-black shadow-hard hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all flex items-center justify-center gap-2"
                                    >
                                        {isCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                                        Create Account
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>

                    {/* RIGHT: USER LIST */}
                    <div className="lg:col-span-2">
                        <div className="bg-white border-4 border-bauhaus-black shadow-hard-lg overflow-hidden flex flex-col h-[600px]">
                            <div className="bg-bauhaus-black text-white px-6 py-4 flex justify-between items-center shrink-0">
                                <h3 className="font-bold uppercase flex items-center gap-2">
                                    <Users className="w-5 h-5" /> Directory ({users.length})
                                </h3>
                                <button onClick={fetchUsers} className="p-1 hover:text-bauhaus-yellow transition-colors" title="Refresh">
                                    <Loader2 className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                                </button>
                            </div>
                            
                            <div className="overflow-auto flex-1">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-gray-100 border-b-2 border-bauhaus-black font-bold uppercase text-xs sticky top-0 z-10">
                                        <tr>
                                            <th className="px-6 py-3">User</th>
                                            <th className="px-6 py-3">Role</th>
                                            <th className="px-6 py-3">Status</th>
                                            <th className="px-6 py-3 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                        {loading && users.length === 0 ? (
                                            <tr><td colSpan={4} className="p-12 text-center text-gray-500 font-bold uppercase">Loading directory...</td></tr>
                                        ) : users.map(user => (
                                            <tr key={user.uid} className={`transition-colors ${user.isBanned ? 'bg-red-50 hover:bg-red-100' : 'hover:bg-yellow-50'}`}>
                                                <td className="px-6 py-4">
                                                    <div className={`font-bold ${user.isBanned ? 'text-red-700 line-through decoration-2' : 'text-bauhaus-black'}`}>{user.email}</div>
                                                    <div className="text-[10px] font-mono text-gray-400">{user.uid}</div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <select 
                                                        className="text-xs font-bold uppercase border-2 border-gray-200 bg-white p-1 focus:border-bauhaus-black focus:outline-none cursor-pointer"
                                                        value={user.role}
                                                        onChange={(e) => handleRoleUpdate(user.uid, e.target.value as UserRole)}
                                                        disabled={user.isBanned}
                                                    >
                                                        <option value="trial">Trial</option>
                                                        <option value="user">User</option>
                                                        <option value="admin">Admin</option>
                                                    </select>
                                                </td>
                                                <td className="px-6 py-4">
                                                    {user.isBanned ? (
                                                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-600 text-white text-[10px] font-black uppercase">
                                                            <Ban className="w-3 h-3" /> Banned
                                                        </span>
                                                    ) : (
                                                        <div className="flex items-center gap-2">
                                                            <BarChart className="w-4 h-4 text-gray-400" />
                                                            <span className="font-mono font-bold">
                                                                {user.usage?.projectsCount || 0}
                                                                <span className="text-gray-400 font-normal">
                                                                    / {user.limits?.maxProjects === -1 ? '∞' : user.limits?.maxProjects}
                                                                </span>
                                                            </span>
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <button 
                                                        onClick={() => setSelectedUser(user)}
                                                        className={`p-2 rounded transition-colors ${
                                                            user.isBanned 
                                                                ? 'text-green-600 hover:bg-green-100' 
                                                                : 'text-gray-400 hover:text-bauhaus-red hover:bg-red-50'
                                                        }`}
                                                        title={user.isBanned ? "Unban User" : "Ban User"}
                                                    >
                                                        {user.isBanned ? <Unlock className="w-4 h-4" /> : <Ban className="w-4 h-4" />}
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- CUSTOM BAN/UNBAN MODAL --- */}
            <AnimatePresence>
                {selectedUser && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <MotionDiv
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-bauhaus-black/80 backdrop-blur-sm"
                            onClick={() => !isProcessingAction && setSelectedUser(null)}
                        />
                        <MotionDiv
                            initial={{ scale: 0.9, y: 20, opacity: 0 }}
                            animate={{ scale: 1, y: 0, opacity: 1 }}
                            exit={{ scale: 0.9, y: 20, opacity: 0 }}
                            className="bg-white w-full max-w-md border-4 border-bauhaus-black shadow-[20px_20px_0px_0px_#f0c020] relative z-10 flex flex-col"
                        >
                            <div className={`p-5 border-b-4 border-bauhaus-black flex justify-between items-center text-white ${selectedUser.isBanned ? 'bg-green-600' : 'bg-bauhaus-red'}`}>
                                <h3 className="text-xl font-black uppercase flex items-center gap-2 tracking-wide">
                                    {selectedUser.isBanned ? (
                                        <><Unlock className="w-6 h-6" /> Unban User</>
                                    ) : (
                                        <><Ban className="w-6 h-6 fill-white text-bauhaus-red" /> Ban User</>
                                    )}
                                </h3>
                                <button onClick={() => setSelectedUser(null)} disabled={isProcessingAction} className="hover:rotate-90 transition-transform">
                                    <X className="w-6 h-6" strokeWidth={3} />
                                </button>
                            </div>
                            
                            <div className="p-8">
                                <p className="font-bold text-lg mb-4 leading-tight">
                                    {selectedUser.isBanned 
                                        ? "Do you want to restore access for this user?" 
                                        : "Are you sure you want to suspend this user?"}
                                </p>
                                <div className="bg-gray-100 p-4 border-2 border-gray-200 mb-6">
                                    <div className="text-xs font-bold uppercase text-gray-500 mb-1">Target Account</div>
                                    <div className="font-mono text-sm font-bold text-bauhaus-black break-all">{selectedUser.email}</div>
                                </div>
                                
                                <div className="space-y-3">
                                    {selectedUser.isBanned ? (
                                        <div className="flex gap-3 items-start text-xs font-medium text-gray-600 bg-green-50 p-2 border border-green-100">
                                            <Check className="w-4 h-4 shrink-0 text-green-600" />
                                            <p>User will be able to log in and access the workspace again.</p>
                                        </div>
                                    ) : (
                                        <div className="flex gap-3 items-start text-xs font-medium text-gray-600 bg-red-50 p-2 border border-red-100">
                                            <Lock className="w-4 h-4 shrink-0 text-bauhaus-red" />
                                            <p>User will be blocked immediately. Their data is preserved but inaccessible to them.</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="p-5 bg-gray-50 border-t-4 border-bauhaus-black flex justify-end gap-3">
                                <button
                                    onClick={() => setSelectedUser(null)}
                                    disabled={isProcessingAction}
                                    className="px-6 py-3 font-bold uppercase text-xs border-2 border-bauhaus-black bg-white hover:bg-gray-100 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={toggleBanStatus}
                                    disabled={isProcessingAction}
                                    className={`
                                        px-6 py-3 font-bold uppercase text-xs border-2 border-bauhaus-black text-white shadow-hard-sm hover:shadow-none hover:translate-x-[1px] hover:translate-y-[1px] flex items-center gap-2 transition-all
                                        ${selectedUser.isBanned ? 'bg-green-600' : 'bg-bauhaus-red'}
                                    `}
                                >
                                    {isProcessingAction ? <Loader2 className="w-3 h-3 animate-spin" /> : (
                                        selectedUser.isBanned ? <Unlock className="w-3 h-3" /> : <Ban className="w-3 h-3" />
                                    )}
                                    {selectedUser.isBanned ? "Confirm Unban" : "Confirm Ban"}
                                </button>
                            </div>
                        </MotionDiv>
                    </div>
                )}
            </AnimatePresence>

        </div>
    );
};
