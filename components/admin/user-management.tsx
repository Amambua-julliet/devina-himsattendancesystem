"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MoreHorizontal, CheckCircle, XCircle, Trash2, Edit } from "lucide-react"
import { getAllUserProfiles, updateUserProfile, deleteUserProfile } from "@/lib/firebase-firestore"
import type { UserProfile } from "@/types/user"
import { toast } from "@/components/ui/use-toast"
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
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const getRoleBadge = (role: string) => {
  switch (role) {
    case "admin":
      return <Badge className="bg-red-500 hover:bg-red-600">Admin</Badge>
    case "teacher":
      return <Badge className="bg-blue-500 hover:bg-blue-600">Teacher</Badge>
    case "attendance_monitor":
      return <Badge className="bg-purple-500 hover:bg-purple-600">Monitor</Badge>
    case "class_delegate":
      return <Badge className="bg-green-500 hover:bg-green-600">Delegate</Badge>
    case "student":
      return <Badge className="bg-yellow-500 hover:bg-yellow-600">Student</Badge>
    default:
      return <Badge variant="secondary">Unknown</Badge>
  }
}

export default function UserManagement() {
  const [users, setUsers] = useState<UserProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [filteredUsers, setFilteredUsers] = useState<UserProfile[]>([])

  useEffect(() => {
    fetchUsers()
  }, [])

  useEffect(() => {
    const lowercasedSearchTerm = searchTerm.toLowerCase()
    const filtered = users.filter(
      (user) =>
        user.firstName.toLowerCase().includes(lowercasedSearchTerm) ||
        user.lastName.toLowerCase().includes(lowercasedSearchTerm) ||
        user.email.toLowerCase().includes(lowercasedSearchTerm) ||
        user.role.toLowerCase().includes(lowercasedSearchTerm) ||
        (user.school && user.school.toLowerCase().includes(lowercasedSearchTerm)) ||
        (user.department && user.department.toLowerCase().includes(lowercasedSearchTerm)),
    )
    setFilteredUsers(filtered)
  }, [searchTerm, users])

  const fetchUsers = async () => {
    setLoading(true)
    const result = await getAllUserProfiles()
    if (result.success && result.data) {
      setUsers(result.data)
    } else {
      toast({
        title: "Error",
        description: result.error || "Failed to load users.",
        variant: "destructive",
      })
    }
    setLoading(false)
  }

  const handleApproveToggle = async (user: UserProfile) => {
    const newApprovalStatus = !user.isApproved
    const result = await updateUserProfile(user.uid, { isApproved: newApprovalStatus })
    if (result.success) {
      toast({
        title: "Success",
        description: `User ${user.firstName} ${newApprovalStatus ? "approved" : "unapproved"} successfully.`,
      })
      fetchUsers()
    } else {
      toast({
        title: "Error",
        description: result.error || "Failed to update user approval status.",
        variant: "destructive",
      })
    }
  }

  const handleActiveToggle = async (user: UserProfile) => {
    const newActiveStatus = !user.isActive
    const result = await updateUserProfile(user.uid, { isActive: newActiveStatus })
    if (result.success) {
      toast({
        title: "Success",
        description: `User ${user.firstName} ${newActiveStatus ? "activated" : "deactivated"} successfully.`,
      })
      fetchUsers()
    } else {
      toast({
        title: "Error",
        description: result.error || "Failed to update user active status.",
        variant: "destructive",
      })
    }
  }

  const handleDeleteUser = async (uid: string) => {
    const result = await deleteUserProfile(uid)
    if (result.success) {
      toast({
        title: "Success",
        description: "User deleted successfully.",
      })
      fetchUsers()
    } else {
      toast({
        title: "Error",
        description: result.error || "Failed to delete user.",
        variant: "destructive",
      })
    }
  }

  const handleEditClick = (user: UserProfile) => {
    setEditingUser({ ...user }) // Create a copy to edit
    setIsEditDialogOpen(true)
  }

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (editingUser) {
      setEditingUser({ ...editingUser, [e.target.id]: e.target.value })
    }
  }

  const handleRoleChange = (value: string) => {
    if (editingUser) {
      setEditingUser({ ...editingUser, role: value as UserProfile["role"] })
    }
  }

  const handleUpdateUser = async () => {
    if (!editingUser) return

    const { uid, ...dataToUpdate } = editingUser
    const result = await updateUserProfile(uid, dataToUpdate)

    if (result.success) {
      toast({
        title: "Success",
        description: "User profile updated successfully.",
      })
      setIsEditDialogOpen(false)
      setEditingUser(null)
      fetchUsers()
    } else {
      toast({
        title: "Error",
        description: result.error || "Failed to update user profile.",
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>User Management</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Loading users...</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* All Users */}
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Edit className="h-5 w-5" /> All System Users ({filteredUsers.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 mb-4">
            <Edit className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Approved</TableHead>
                <TableHead>Active</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((user) => (
                <TableRow key={user.uid}>
                  <TableCell className="font-medium">
                    {user.firstName} {user.lastName}
                  </TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{getRoleBadge(user.role)}</TableCell>
                  <TableCell>
                    {user.isApproved ? (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-500" />
                    )}
                  </TableCell>
                  <TableCell>
                    {user.isActive ? (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-500" />
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEditClick(user)}>
                          <Edit className="mr-2 h-4 w-4" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleApproveToggle(user)}>
                          {user.isApproved ? (
                            <>
                              <XCircle className="mr-2 h-4 w-4" /> Unapprove
                            </>
                          ) : (
                            <>
                              <CheckCircle className="mr-2 h-4 w-4" /> Approve
                            </>
                          )}
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleActiveToggle(user)}>
                          {user.isActive ? (
                            <>
                              <XCircle className="mr-2 h-4 w-4" /> Deactivate
                            </>
                          ) : (
                            <>
                              <CheckCircle className="mr-2 h-4 w-4" /> Activate
                            </>
                          )}
                        </DropdownMenuItem>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                              <Trash2 className="mr-2 h-4 w-4" /> Delete
                            </DropdownMenuItem>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete the user account and remove
                                their data from our servers.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteUser(user.uid)}>Continue</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {/* Edit User Dialog */}
          {editingUser && (
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Edit User Profile</DialogTitle>
                  <DialogDescription>Make changes to the user's profile here.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="firstName" className="text-right">
                      First Name
                    </Label>
                    <Input
                      id="firstName"
                      value={editingUser.firstName}
                      onChange={handleEditChange}
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="lastName" className="text-right">
                      Last Name
                    </Label>
                    <Input
                      id="lastName"
                      value={editingUser.lastName}
                      onChange={handleEditChange}
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="email" className="text-right">
                      Email
                    </Label>
                    <Input
                      id="email"
                      value={editingUser.email}
                      onChange={handleEditChange}
                      className="col-span-3"
                      disabled
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="role" className="text-right">
                      Role
                    </Label>
                    <Select value={editingUser.role} onValueChange={handleRoleChange}>
                      <SelectTrigger id="role" className="col-span-3">
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Administrator</SelectItem>
                        <SelectItem value="teacher">Teacher</SelectItem>
                        <SelectItem value="attendance_monitor">Attendance Monitor</SelectItem>
                        <SelectItem value="class_delegate">Class Delegate</SelectItem>
                        <SelectItem value="student">Student</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {/* Add more fields as needed for editing */}
                </div>
                <Button onClick={handleUpdateUser}>Save changes</Button>
              </DialogContent>
            </Dialog>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
