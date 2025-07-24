"use client"

import { useEffect, useState } from "react"
import { getAllUsers, updateUserProfile, deleteUserProfile } from "@/lib/firebase-firestore"
import type { UserProfile, UserRole } from "@/types/user"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

export default function UserManagement() {
  const [users, setUsers] = useState<UserProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const userList = await getAllUsers()
      setUsers(userList)
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to fetch users: ${error.message}`,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateUser = async () => {
    if (!editingUser) {
      toast({
        title: "Error",
        description: "No user selected for editing.",
        variant: "destructive",
      })
      return
    }
    try {
      await updateUserProfile(editingUser.uid, {
        displayName: editingUser.displayName,
        role: editingUser.role,
        matriculeNumber: editingUser.matriculeNumber,
      })
      toast({
        title: "Success",
        description: "User updated successfully.",
      })
      setEditingUser(null)
      fetchUsers()
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to update user: ${error.message}`,
        variant: "destructive",
      })
    }
  }

  const handleDeleteUser = async (uid: string) => {
    try {
      await deleteUserProfile(uid)
      toast({
        title: "Success",
        description: "User deleted successfully.",
      })
      fetchUsers()
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to delete user: ${error.message}`,
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return <div className="text-center py-8">Loading users...</div>
  }

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">User Management</h2>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Display Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Matricule No.</TableHead>
            <TableHead>Created At</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.uid}>
              <TableCell>{user.displayName}</TableCell>
              <TableCell>{user.email}</TableCell>
              <TableCell>{user.role}</TableCell>
              <TableCell>{user.matriculeNumber || "N/A"}</TableCell>
              <TableCell>{user.createdAt.toLocaleDateString()}</TableCell>
              <TableCell>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mr-2 bg-transparent"
                      onClick={() => setEditingUser(user)}
                    >
                      Edit
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Edit User</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="editDisplayName" className="text-right">
                          Display Name
                        </Label>
                        <Input
                          id="editDisplayName"
                          value={editingUser?.displayName || ""}
                          onChange={(e) =>
                            setEditingUser((prev) => (prev ? { ...prev, displayName: e.target.value } : null))
                          }
                          className="col-span-3"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="editRole" className="text-right">
                          Role
                        </Label>
                        <Select
                          onValueChange={(value: string) =>
                            setEditingUser((prev) => (prev ? { ...prev, role: value as UserRole } : null))
                          }
                          value={editingUser?.role || "student"}
                        >
                          <SelectTrigger className="col-span-3">
                            <SelectValue placeholder="Select a role" />
                          </SelectTrigger>
                          <SelectContent>
                            {["student", "teacher", "attendance_monitor", "class_delegate", "admin"].map((role) => (
                              <SelectItem key={role} value={role}>
                                {role.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase())}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      {editingUser?.matriculeNumber && (
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="editMatriculeNumber" className="text-right">
                            Matricule No.
                          </Label>
                          <Input
                            id="editMatriculeNumber"
                            value={editingUser?.matriculeNumber || ""}
                            onChange={(e) =>
                              setEditingUser((prev) => (prev ? { ...prev, matriculeNumber: e.target.value } : null))
                            }
                            className="col-span-3"
                            disabled
                          />
                        </div>
                      )}
                    </div>
                    <DialogFooter>
                      <Button onClick={handleUpdateUser}>Save Changes</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm">
                      Delete
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the user.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDeleteUser(user.uid)}>Delete</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
