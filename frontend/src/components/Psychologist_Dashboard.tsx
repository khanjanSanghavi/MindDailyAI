import React, { useEffect, useState } from "react";
import axios from "axios";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from 'react-router-dom';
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
  const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);
  const [infoUser, setInfoUser] = useState<User | null>(null);
  const [psychologist, setPsychologist] = useState({ name: "", email: "" });
  const [isEditing, setIsEditing] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/users/")
      .then((res) => setUsers(res.data))
      .catch(() => console.error("Failed to fetch users"));

    const id = localStorage.getItem("psychologistId");
    if (id) {
      axios
        .get(`http://127.0.0.1:8000/psychologist/${id}`)
        .then((res) =>
          setPsychologist({ name: res.data.name, email: res.data.email })
        )
        .catch(() => console.error("Failed to fetch psychologist profile"));
    }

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
    console.log("Update user clicked", selectedUser);
    closeModal();
  };

  const handleDeleteUser = () => {
    console.log("Delete user clicked", selectedUser);
    closeModal();
  };

  const handleMoreInfo = (user: User) => {
    setInfoUser(user);
    setIsInfoModalOpen(true);
  };

  const handleUpdatePsychologist = () => {
    const id = localStorage.getItem("psychologistId");
    if (!id) return;
    axios
      .put(`http://127.0.0.1:8000/psychologist/${id}`, {
        id: id,
        name: psychologist.name,
        email: psychologist.email,
      })
      .then(() => {
        toast({ title: "Profile updated successfully" });
        setIsEditing(false);
      })
      .catch(() => toast({ title: "Failed to update profile" }));
  };

  const handleDeletePsychologist = () => {
    const id = localStorage.getItem("psychologistId");
    if (!id) return;
    axios
      .delete(`http://127.0.0.1:8000/psychologist/${id}`)
      .then(() => toast({ title: "Profile deleted successfully" }))
      .catch(() => toast({ title: "Failed to delete profile" }));
    navigate("/login");
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isModalOpen) closeModal();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isModalOpen]);

  return (
    <div className="p-6">
      <div className="bg-gray-900 border border-gray-700 rounded-lg p-5 mb-6 text-gray-100">
        <h2 className="text-xl font-semibold mb-2">Your Profile</h2>
        {isEditing ? (
          <>
            <div className="mb-3">
              <label className="block text-gray-300 text-sm mb-1">Name</label>
              <input
                type="text"
                value={psychologist.name}
                onChange={(e) =>
                  setPsychologist((prev) => ({ ...prev, name: e.target.value }))
                }
                className="w-full p-2 rounded bg-gray-800 border border-gray-700 text-white"
              />
            </div>
            <div className="mb-3">
              <label className="block text-gray-300 text-sm mb-1">Email</label>
              <input
                type="email"
                value={psychologist.email}
                onChange={(e) =>
                  setPsychologist((prev) => ({ ...prev, email: e.target.value }))
                }
                className="w-full p-2 rounded bg-gray-800 border border-gray-700 text-white"
              />
            </div>
            <div className="flex gap-3 mt-3">
              <button
                onClick={handleUpdatePsychologist}
                className="px-4 py-2 bg-green-600 text-white rounded"
              >
                Save Changes
              </button>
              <button
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 bg-gray-700 text-white rounded"
              >
                Cancel
              </button>
            </div>
          </>
        ) : (
          <>
            <p>
              <strong>Name:</strong> {psychologist.name}
            </p>
            <p>
              <strong>Email:</strong> {psychologist.email}
            </p>
            <div className="mt-3 flex gap-3">
              <button
                onClick={() => setIsEditing(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded"
              >
                Edit Profile
              </button>
              <button
                onClick={handleDeletePsychologist}
                className="px-4 py-2 bg-red-600 text-white rounded"
              >
                Delete Profile
              </button>
            </div>
          </>
        )}
      </div>

      <h1 className="text-2xl font-semibold mb-4">Psychologist Dashboard</h1>
      <div className="overflow-x-auto bg-black rounded shadow">
        <table className="min-w-full divide-y divide-gray-700">
          <thead className="bg-gray-800">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-200 uppercase tracking-wider">
                Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-200 uppercase tracking-wider">
                Email
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-200 uppercase tracking-wider">
                Severity
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-200 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-black divide-y divide-gray-700">
            {users.map((user) => (
              <tr key={user.id}>
                <td className="px-6 py-4 whitespace-nowrap text-gray-100">
                  {user.name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-100">
                  {user.email}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-100">
                  {user.severity ?? "-"}
                </td>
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

      {isModalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black opacity-60"
            onClick={closeModal}
          />
          <div className="bg-gray-900 text-gray-100 rounded-lg shadow-lg z-10 max-w-lg w-full p-6 border border-gray-700">
            <h2 className="text-xl font-semibold mb-4 text-gray-100">
              Manage profile
            </h2>
            <div className="mb-4 text-gray-200">
              <p>
                <strong>Name:</strong> {selectedUser.name}
              </p>
              <p>
                <strong>Email:</strong> {selectedUser.email}
              </p>
              <p>
                <strong>Severity:</strong> {selectedUser.severity ?? "N/A"}
              </p>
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

      {isInfoModalOpen && infoUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black opacity-60"
            onClick={() => setIsInfoModalOpen(false)}
          />
          <div className="bg-gray-900 text-gray-100 rounded-lg shadow-lg z-10 max-w-2xl w-full p-6 border border-gray-700 overflow-y-auto max-h-[80vh]">
            <h2 className="text-xl font-semibold mb-4">User Details</h2>
            <p>
              <strong>Name:</strong> {infoUser.name}
            </p>
            <p>
              <strong>Email:</strong> {infoUser.email}
            </p>
            <p>
              <strong>Severity:</strong> {infoUser.severity ?? "N/A"}
            </p>
            <div className="mt-4">
              <h3 className="text-lg font-semibold mb-2">Gathered Data:</h3>
              {infoUser.gathered_data ? (
                <pre className="bg-gray-800 p-3 rounded text-sm overflow-x-auto">
                  {JSON.stringify(infoUser.gathered_data, null, 2)}
                </pre>
              ) : (
                <p className="text-gray-400">No gathered data available</p>
              )}
            </div>
            <div className="flex justify-end mt-4">
              <button
                onClick={() => setIsInfoModalOpen(false)}
                className="px-4 py-2 bg-gray-700 text-white rounded"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Psychologist_Dashboard;
