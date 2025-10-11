import React, { useEffect, useState } from "react";
import axios from "axios";
import { useToast } from "@/hooks/use-toast";

// Notes:
// - Replace the placeholder axios call in `useEffect` with your real endpoint, e.g.:
//     axios.get('/api/users').then(res => setUsers(res.data))
// - Update / Delete API calls should be placed in the commented areas inside the modal handlers.

// Simple User interface derived from backend Pydantic model
export interface User {
    id: number;
    name: string;
    email: string;
    severity?: string;
    gathered_data?: Record<string, any> | any;
}

const Psychologist_Dashboard: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

        const { toast } = useToast();

        useEffect(() => {
        // TODO: replace this placeholder with the real API call. We will use axios.
        axios.get("http://127.0.0.1:8000/users/")
          .then(res => setUsers(res.data))
          .catch(err => console.error('Failed to fetch users', err));

            // show a small welcome toast when dashboard loads
            toast({
                title: "Welcome back!",
                description: `Psychologist dashboard loaded.`,
            });
    }, []);

    const openManageModal = (user: User) => {
        setSelectedUser(user);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedUser(null);
    };

    const handleUpdateUser = () => {
        // TODO: call your Update User API here (PUT / PATCH)
        // Example (when API ready):
        // axios.put(`/api/users/${selectedUser.id}`, { ...payload })
        console.log("Update user clicked", selectedUser);
        closeModal();
    };

    const handleDeleteUser = () => {
        // TODO: call your Delete User API here (DELETE)
        // Example (when API ready):
        // axios.delete(`/api/users/${selectedUser.id}`)
        console.log("Delete user clicked", selectedUser);
        closeModal();
    };

    const handleMoreInfo = (user: User) => {
        //TODO - here we will open an modal which will display user's gathered data in a readable format
        //in future it will display all charts and insights of user 
        alert(`User: ${user.name}\nEmail: ${user.email}\nSeverity: ${user.severity ?? 'N/A'}`);
    };

    // close modal on Escape
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape" && isModalOpen) closeModal();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [isModalOpen]);

    return (
        <div className="p-6">
            <h1 className="text-2xl font-semibold mb-4">Psychologist Dashboard</h1>

                            <div className="overflow-x-auto bg-black rounded shadow">
                                <table className="min-w-full divide-y divide-gray-700">
                                    <thead className="bg-gray-800">
                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-200 uppercase tracking-wider">Name</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-200 uppercase tracking-wider">Email</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-200 uppercase tracking-wider">Severity</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-200 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                                    <tbody className="bg-black divide-y divide-gray-700">
                        {users.map((user) => (
                            <tr key={user.id}>
                                                <td className="px-6 py-4 whitespace-nowrap text-gray-100">{user.name}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-gray-100">{user.email}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-gray-100">{user.severity ?? "-"}</td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleMoreInfo(user)}
                                                            className="px-3 py-1 rounded bg-blue-500 text-white text-sm"
                                        >
                                            More info
                                        </button>
                                        <button
                                            onClick={() => openManageModal(user)}
                                                            className="px-3 py-1 rounded bg-gray-700 text-white text-sm"
                                        >
                                            Manage profile
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Modal */}
            {isModalOpen && selectedUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                                    <div className="absolute inset-0 bg-black opacity-60" onClick={closeModal} />

                                            <div className="bg-gray-900 text-gray-100 rounded-lg shadow-lg z-10 max-w-lg w-full p-6 border border-gray-700">
                            <h2 className="text-xl font-semibold mb-4 text-gray-100">Manage profile</h2>

                            <div className="mb-4 text-gray-200">
                                <p><strong>Name:</strong> {selectedUser.name}</p>
                                <p><strong>Email:</strong> {selectedUser.email}</p>
                                <p><strong>Severity:</strong> {selectedUser.severity ?? 'N/A'}</p>
                            </div>

                            <div className="flex justify-end gap-3">
                                <button
                                    onClick={handleUpdateUser}
                                    className="px-4 py-2 bg-green-600 text-white rounded"
                                >
                                    Update user
                                </button>
                                <button
                                    onClick={handleDeleteUser}
                                    className="px-4 py-2 bg-red-600 text-white rounded"
                                >
                                    Delete user
                                </button>
                                <button
                                    onClick={closeModal}
                                    className="px-4 py-2 bg-gray-700 text-white rounded"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                </div>
            )}
        </div>
    );
};

export default Psychologist_Dashboard;