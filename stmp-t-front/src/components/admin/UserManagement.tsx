import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Users,
  Search,
  Plus,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  X,
  GraduationCap,
  BookOpen,
  Filter,
  Loader2,
  RefreshCw,
  Shield,
  AlertCircle,
  FileSpreadsheet,
  UploadCloud,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { useUsers, useUserMutations } from "@/hooks";
import { usersService } from "@/services/users.service";
import { ALL_WORKSPACES } from "@/contexts/WorkspaceContext";
import type { User, UserRole } from "@/types";

const ITEMS_PER_PAGE = 6;

export function UserManagement() {
  const { users, loading, error, refetch, stats } = useUsers();
  const { createUser, updateUser, deleteUser, loading: mutationLoading } = useUserMutations();

  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | UserRole>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "student" as UserRole,
    teacher: "" as string,
    year: 1,
    term: 1,
    workspaces: [] as { year: number; term: number }[],
  });

  const [formError, setFormError] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  // Import state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<{
    created: number;
    failed: { row: number; email: string; reason: string }[];
  } | null>(null);

  // Get teachers for the dropdown
  const teachers = users.filter((u) => u.role === "teacher");

  // Filter users
  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === "all" || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  // Pagination
  const totalPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedUsers = filteredUsers.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, roleFilter]);

  const handleCreate = () => {
    setEditingUser(null);
    setFormData({ name: "", email: "", password: "", role: "student", teacher: "", year: 1, term: 1, workspaces: [] });
    setFormError(null);
    setShowModal(true);
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    const teacherId = user.teacher
      ? typeof user.teacher === "string"
        ? user.teacher
        : user.teacher._id
      : "";
    setFormData({
      name: user.name,
      email: user.email,
      password: "",
      role: user.role,
      teacher: teacherId,
      year: user.year || 1,
      term: user.term || 1,
      workspaces: (user as any).workspaces || [],
    });
    setFormError(null);
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteUser(id);
      setDeleteConfirm(null);
      refetch();
    } catch (err) {
      console.error("Failed to delete user:", err);
    }
  };

  const handleSave = async () => {
    setFormError(null);

    if (!formData.name.trim()) return setFormError("Name is required");
    if (!formData.email.trim()) return setFormError("Email is required");
    if (!editingUser && !formData.password) return setFormError("Password is required for new users");
    if (!editingUser && formData.password.length < 6) return setFormError("Password must be at least 6 characters");

    try {
      if (editingUser) {
        const updateData: any = {
          name: formData.name,
          email: formData.email,
          role: formData.role,
          ...(formData.password ? { password: formData.password } : {}),
        };
        if (formData.role === "student") {
          updateData.teacher = formData.teacher || undefined;
          updateData.year = formData.year;
          updateData.term = formData.term;
        } else if (formData.role === "teacher") {
          updateData.workspaces = formData.workspaces.map((ws: any) => ({
            year: Number(ws.year),
            term: Number(ws.term)
          }));
          updateData.teacher = undefined;
        } else if (formData.role === "admin") {
          updateData.teacher = undefined;
        }
        await updateUser(editingUser._id, updateData);
      } else {
        await createUser({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: formData.role,
          ...(formData.role === "student"
            ? { teacher: formData.teacher || undefined, year: formData.year, term: formData.term }
            : {}),
          ...(formData.role === "teacher"
            ? { workspaces: formData.workspaces }
            : {}),
        } as any);
      }
      setShowModal(false);
      refetch();
    } catch (err: any) {
      setFormError(err instanceof Error ? err.message : "Failed to save user");
    }
  };

  const handleImport = async () => {
    if (!importFile) return;
    try {
      setImporting(true);
      setFormError(null);
      const result = await usersService.importStudents(importFile);
      setImportResult(result);
      refetch();
    } catch (err: any) {
      setFormError(err?.response?.data?.message || err.message || "Import failed");
    } finally {
      setImporting(false);
    }
  };

  const toggleWorkspace = (ws: { year: number; term: number }) => {
    setFormData((prev) => {
      const exists = prev.workspaces.some((w) => w.year === ws.year && w.term === ws.term);
      if (exists) {
        return { ...prev, workspaces: prev.workspaces.filter((w) => w.year !== ws.year || w.term !== ws.term) };
      }
      return { ...prev, workspaces: [...prev.workspaces, ws] };
    });
  };

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case "admin":
        return <Shield className="h-5 w-5 text-red-600 dark:text-red-400" />;
      case "teacher":
        return <BookOpen className="h-5 w-5 text-purple-600 dark:text-purple-400" />;
      default:
        return <GraduationCap className="h-5 w-5 text-blue-600 dark:text-blue-400" />;
    }
  };

  const getRoleBgColor = (role: UserRole) => {
    switch (role) {
      case "admin":
        return "bg-red-100 dark:bg-red-900/30";
      case "teacher":
        return "bg-purple-100 dark:bg-purple-900/30";
      default:
        return "bg-blue-100 dark:bg-blue-900/30";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          {error}
          <Button variant="link" onClick={refetch} className="ml-2">
            Try again
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold flex items-center gap-2">
            <Users className="h-6 w-6 text-primary" />
            User Management
          </h2>
          <p className="text-muted-foreground text-sm mt-1">
            Manage students, teachers, and admins in your platform
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={refetch} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button variant="outline" className="border-emerald-500/50 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30" onClick={() => { setShowImportModal(true); setImportResult(null); setImportFile(null); }}>
            <FileSpreadsheet className="h-4 w-4 mr-2" />
            Import Excel
          </Button>
          <Button onClick={handleCreate} className="shadow-lg">
            <Plus className="h-4 w-4 mr-2" />
            Add User
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-md">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                name="userSearch"
                autoComplete="off"
                placeholder="Search by name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value as "all" | UserRole)}
                  className="h-10 px-3 rounded-md border border-input bg-background text-sm"
                >
                  <option value="all">All Roles</option>
                  <option value="student">Students</option>
                  <option value="teacher">Teachers</option>
                  <option value="admin">Admins</option>
                </select>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* User List */}
      <Card className="border-0 shadow-lg">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center justify-between">
            <span>Showing {paginatedUsers.length} of {filteredUsers.length} users</span>
            <div className="flex gap-2">
              <Badge variant="secondary" className="font-normal">
                <GraduationCap className="h-3 w-3 mr-1" />
                {stats.students} Students
              </Badge>
              <Badge variant="secondary" className="font-normal">
                <BookOpen className="h-3 w-3 mr-1" />
                {stats.teachers} Teachers
              </Badge>
              <Badge variant="secondary" className="font-normal">
                <Shield className="h-3 w-3 mr-1" />
                {stats.admins} Admins
              </Badge>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50 border-y">
                <tr>
                  <th className="text-left p-4 font-medium text-sm">User</th>
                  <th className="text-left p-4 font-medium text-sm hidden md:table-cell">Role</th>
                  <th className="text-left p-4 font-medium text-sm hidden lg:table-cell">Joined</th>
                  <th className="text-right p-4 font-medium text-sm">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedUsers.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-muted-foreground">No users found</td>
                  </tr>
                ) : (
                  paginatedUsers.map((user) => (
                    <tr key={user._id} className="border-b hover:bg-muted/30 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className={`h-10 w-10 rounded-full flex items-center justify-center ${getRoleBgColor(user.role)}`}>
                            {getRoleIcon(user.role)}
                          </div>
                          <div>
                            <p className="font-medium text-sm">{user.name}</p>
                            <p className="text-xs text-muted-foreground">{user.email}</p>
                            {user.role === "student" && user.teacher && typeof user.teacher === "object" && (
                              <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-0.5">
                                Teacher: {user.teacher.name}
                              </p>
                            )}
                            {user.role === "teacher" && (user as any).workspaces?.length > 0 && (
                              <div className="flex gap-1 mt-1 flex-wrap">
                                {(user as any).workspaces.map((ws: any, i: number) => (
                                  <span key={i} className="text-[10px] bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300 px-1.5 py-0.5 rounded">
                                    S{ws.year} T{ws.term}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="p-4 hidden md:table-cell">
                        <Badge variant="outline" className="capitalize">{user.role}</Badge>
                      </td>
                      <td className="p-4 hidden lg:table-cell text-sm text-muted-foreground">
                        {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A"}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => handleEdit(user)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          {deleteConfirm === user._id ? (
                            <div className="flex gap-1">
                              <Button variant="destructive" size="sm" onClick={() => handleDelete(user._id)} disabled={mutationLoading}>
                                {mutationLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirm"}
                              </Button>
                              <Button variant="outline" size="sm" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
                            </div>
                          ) : (
                            <Button variant="ghost" size="icon" onClick={() => setDeleteConfirm(user._id)} className="text-destructive hover:bg-destructive/10">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between p-4 border-t">
              <p className="text-sm text-muted-foreground">Page {currentPage} of {totalPages}</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  let page;
                  if (totalPages <= 5) page = i + 1;
                  else if (currentPage <= 3) page = i + 1;
                  else if (currentPage >= totalPages - 2) page = totalPages - 4 + i;
                  else page = currentPage - 2 + i;
                  return (
                    <Button key={page} variant={currentPage === page ? "default" : "outline"} size="sm" onClick={() => setCurrentPage(page)} className="w-8">
                      {page}
                    </Button>
                  );
                })}
                <Button variant="outline" size="sm" onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Editor Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-md shadow-2xl max-h-[90vh] flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between pb-2 shrink-0">
              <CardTitle>{editingUser ? "Edit User" : "Add New User"}</CardTitle>
              <Button variant="ghost" size="icon" onClick={() => setShowModal(false)}><X className="h-4 w-4" /></Button>
            </CardHeader>
            <CardContent className="space-y-4 overflow-y-auto pt-2">
              {formError && (
                <Alert variant="destructive"><AlertCircle className="h-4 w-4" /><AlertDescription>{formError}</AlertDescription></Alert>
              )}
              <div className="space-y-2">
                <Label>Name</Label>
                <Input name="userName" autoComplete="off" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Full name" />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" name="userEmail" autoComplete="off" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="Email address" />
              </div>
              <div className="space-y-2">
                <Label>Password {editingUser && "(leave blank to keep current)"}</Label>
                <Input type="password" name="userPassword" autoComplete="new-password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} placeholder={editingUser ? "New password" : "Password (min 6 chars)"} />
              </div>
              <div className="space-y-2">
                <Label>Role</Label>
                <select value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole, teacher: "", workspaces: [] })} className="w-full h-10 px-3 rounded-md border border-input bg-background">
                  <option value="student">Student</option>
                  <option value="teacher">Teacher</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              {formData.role === "student" && (
                <div className="space-y-4 p-4 bg-muted/30 rounded-lg border">
                  <div className="space-y-2">
                    <Label>Assign to Teacher</Label>
                    <select value={formData.teacher} onChange={(e) => setFormData({ ...formData, teacher: e.target.value })} className="w-full h-10 px-3 rounded-md border border-input bg-background">
                      <option value="">-- No Teacher --</option>
                      {teachers.map((t) => (
                        <option key={t._id} value={t._id}>{t.name} ({t.email})</option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Year</Label>
                      <select value={formData.year} onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })} className="w-full h-10 px-3 rounded-md border border-input bg-background">
                        <option value={1}>Sec 1</option>
                        <option value={2}>Sec 2</option>
                        <option value={3}>Sec 3</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label>Term</Label>
                      <select value={formData.term} onChange={(e) => setFormData({ ...formData, term: parseInt(e.target.value) })} className="w-full h-10 px-3 rounded-md border border-input bg-background">
                        <option value={1}>Term 1</option>
                        <option value={2}>Term 2</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {formData.role === "teacher" && (
                <div className="space-y-3 p-4 bg-muted/30 rounded-lg border">
                  <Label>Assigned Workspaces</Label>
                  <p className="text-xs text-muted-foreground mb-2">Select which years and terms this teacher can access. If none are selected, they will not see any content.</p>
                  <div className="grid grid-cols-2 gap-2">
                    {ALL_WORKSPACES.map((ws) => {
                      const isSelected = formData.workspaces.some((w) => w.year === ws.year && w.term === ws.term);
                      return (
                        <button
                          key={`${ws.year}-${ws.term}`}
                          type="button"
                          onClick={() => toggleWorkspace(ws)}
                          className={`flex items-center gap-2 p-2 border rounded text-xs text-left transition-colors ${isSelected ? "border-primary bg-primary/10 text-primary font-medium" : "bg-background text-muted-foreground hover:bg-muted"}`}
                        >
                          <div className={`w-4 h-4 rounded-sm border flex items-center justify-center ${isSelected ? "bg-primary border-primary text-primary-foreground" : ""}`}>
                            {isSelected && <CheckCircle2 className="w-3 h-3" />}
                          </div>
                          Year {ws.year} – Term {ws.term}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <Button variant="outline" onClick={() => setShowModal(false)} className="flex-1" disabled={mutationLoading}>Cancel</Button>
                <Button onClick={handleSave} className="flex-1" disabled={mutationLoading}>
                  {mutationLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  {editingUser ? "Update" : "Create"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-lg shadow-2xl">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                <FileSpreadsheet className="h-5 w-5" /> Import Students
              </CardTitle>
              <Button variant="ghost" size="icon" onClick={() => setShowImportModal(false)} disabled={importing}><X className="h-4 w-4" /></Button>
            </CardHeader>
            <CardContent className="space-y-4 pt-2">
              {formError && (
                <Alert variant="destructive"><AlertCircle className="h-4 w-4" /><AlertDescription>{formError}</AlertDescription></Alert>
              )}

              {importResult ? (
                <div className="space-y-4 animate-in fade-in">
                  <div className="flex items-center justify-center p-6 bg-emerald-50 dark:bg-emerald-950/20 rounded-xl border border-emerald-200 dark:border-emerald-800 text-center flex-col">
                    <CheckCircle2 className="h-10 w-10 text-emerald-500 mb-2" />
                    <h3 className="text-xl font-bold text-emerald-700 dark:text-emerald-400">{importResult.created} students imported successfully</h3>
                    <p className="text-sm text-emerald-600 dark:text-emerald-500 mt-1">They are now active in the system.</p>
                  </div>

                  {importResult.failed.length > 0 && (
                    <div>
                      <h4 className="font-semibold flex items-center text-red-600 mb-2 gap-2 text-sm">
                        <XCircle className="h-4 w-4" />
                        {importResult.failed.length} rows failed
                      </h4>
                      <div className="max-h-40 overflow-y-auto border rounded-md divide-y text-sm">
                        {importResult.failed.map((f, i) => (
                          <div key={i} className="flex justify-between p-2 bg-red-50/50 dark:bg-red-950/10">
                            <div>
                              <span className="font-medium mr-2">Row {f.row}:</span>
                              <span className="text-muted-foreground">{f.email || 'No email'}</span>
                            </div>
                            <span className="text-red-500 text-xs">{f.reason}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  <Button className="w-full" onClick={() => setShowImportModal(false)}>Close</Button>
                </div>
              ) : (
                <>
                  <div className="text-sm text-muted-foreground leading-relaxed bg-muted/30 p-4 rounded-lg border">
                    <p className="font-semibold text-foreground mb-1">Expected Excel Columns:</p>
                    <ul className="list-disc pl-5 space-y-1 mt-2">
                      <li><span className="font-medium text-foreground">Name</span>: Student's full name</li>
                      <li><span className="font-medium text-foreground">Email</span>: Unique email address</li>
                      <li><span className="font-medium text-foreground">Password</span>: Initial password</li>
                      <li><span className="font-medium text-foreground">Role</span>: Leave blank or "student"</li>
                      <li><span className="font-medium text-foreground">Teacher Email</span>: Required to auto-assign</li>
                      <li><span className="font-medium text-foreground">Year / Term</span>: Defaults to 1 if blank</li>
                    </ul>
                  </div>

                  <div
                    className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-colors ${importFile ? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20" : "hover:bg-muted/50 border-muted-foreground/30"}`}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <input
                      type="file"
                      accept=".xlsx, .xls"
                      ref={fileInputRef}
                      className="hidden"
                      onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                    />
                    {importFile ? (
                      <>
                        <FileSpreadsheet className="h-10 w-10 text-emerald-500 mb-2" />
                        <p className="font-medium text-emerald-700 dark:text-emerald-400">{importFile.name}</p>
                        <p className="text-xs text-muted-foreground mt-1">{(importFile.size / 1024).toFixed(1)} KB</p>
                      </>
                    ) : (
                      <>
                        <UploadCloud className="h-10 w-10 text-muted-foreground mb-2" />
                        <p className="font-medium">Click to select file</p>
                        <p className="text-xs text-muted-foreground mt-1">.xlsx or .xls formats supported</p>
                      </>
                    )}
                  </div>

                  <div className="flex gap-3 pt-2">
                    <Button variant="outline" onClick={() => setShowImportModal(false)} className="flex-1" disabled={importing}>Cancel</Button>
                    <Button onClick={handleImport} className="flex-1" disabled={!importFile || importing}>
                      {importing ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <UploadCloud className="h-4 w-4 mr-2" />}
                      {importing ? "Importing..." : "Upload & Import"}
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
