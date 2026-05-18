import { useEffect, useState } from "react";
import api from "../../api/axios.js";
import Card from "../../components/ui/Card.jsx";
import Loading from "../../components/ui/Loading.jsx";
import { formatDate } from "../../utils/format.js";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editValues, setEditValues] = useState({ name: "", email: "", role: "user" });
  const [actionError, setActionError] = useState("");
  const [savingId, setSavingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/admin/users");
        setUsers(data || []);
      } catch (error) {
        console.error("Failed to load users", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const startEdit = (user) => {
    setEditingId(user._id);
    setEditValues({
      name: user.name || "",
      email: user.email || "",
      role: user.role || "user"
    });
    setActionError("");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditValues({ name: "", email: "", role: "user" });
  };

  const saveEdit = async (userId) => {
    setSavingId(userId);
    setActionError("");
    try {
      const { data } = await api.put(`/admin/users/${userId}`, editValues);
      setUsers((prev) => prev.map((user) => (user._id === userId ? { ...user, ...data } : user)));
      cancelEdit();
    } catch (error) {
      setActionError(error.response?.data?.message || "Failed to update user");
    } finally {
      setSavingId(null);
    }
  };

  const deleteUser = async (userId) => {
    const confirmed = window.confirm("Delete this user? This will remove their submissions and comparisons.");
    if (!confirmed) return;

    setDeletingId(userId);
    setActionError("");
    try {
      await api.delete(`/admin/users/${userId}`);
      setUsers((prev) => prev.filter((user) => user._id !== userId));
      if (editingId === userId) {
        cancelEdit();
      }
    } catch (error) {
      setActionError(error.response?.data?.message || "Failed to delete user");
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return <Loading label="Loading users" />;

  return (
    <Card>
      <h2 className="text-xl font-semibold">Users</h2>
      {actionError && (
        <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
          {actionError}
        </div>
      )}
      <div className="mt-6 overflow-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-app-muted">
            <tr>
              <th className="pb-2">Name</th>
              <th className="pb-2">Email</th>
              <th className="pb-2">Role</th>
              <th className="pb-2">Solved</th>
              <th className="pb-2">Joined</th>
              <th className="pb-2">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-app-border">
            {users.map((user) => (
              <tr key={user._id}>
                <td className="py-3">
                  {editingId === user._id ? (
                    <input
                      value={editValues.name}
                      onChange={(e) => setEditValues((prev) => ({ ...prev, name: e.target.value }))}
                      className="w-full rounded-md border border-app-border bg-app-bg px-2 py-1 text-app-text"
                    />
                  ) : (
                    user.name
                  )}
                </td>
                <td className="py-3 text-app-muted">
                  {editingId === user._id ? (
                    <input
                      type="email"
                      value={editValues.email}
                      onChange={(e) => setEditValues((prev) => ({ ...prev, email: e.target.value }))}
                      className="w-full rounded-md border border-app-border bg-app-bg px-2 py-1 text-app-text"
                    />
                  ) : (
                    user.email
                  )}
                </td>
                <td className="py-3 text-app-muted">
                  {editingId === user._id ? (
                    <select
                      value={editValues.role}
                      onChange={(e) => setEditValues((prev) => ({ ...prev, role: e.target.value }))}
                      className="w-full rounded-md border border-app-border bg-app-bg px-2 py-1 text-app-text"
                    >
                      <option value="user">user</option>
                      <option value="admin">admin</option>
                    </select>
                  ) : (
                    user.role
                  )}
                </td>
                <td className="py-3 text-app-muted">{user.solvedCount}</td>
                <td className="py-3 text-app-muted">{formatDate(user.createdAt)}</td>
                <td className="py-3">
                  {editingId === user._id ? (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="rounded-md bg-primary-600 px-3 py-1 text-xs font-semibold text-white"
                        onClick={() => saveEdit(user._id)}
                        disabled={savingId === user._id}
                      >
                        {savingId === user._id ? "Saving..." : "Save"}
                      </button>
                      <button
                        type="button"
                        className="rounded-md border border-app-border px-3 py-1 text-xs font-semibold text-app-text"
                        onClick={cancelEdit}
                        disabled={savingId === user._id}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="rounded-md border border-app-border px-3 py-1 text-xs font-semibold text-app-text"
                        onClick={() => startEdit(user)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="rounded-md bg-red-600 px-3 py-1 text-xs font-semibold text-white"
                        onClick={() => deleteUser(user._id)}
                        disabled={deletingId === user._id}
                      >
                        {deletingId === user._id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
