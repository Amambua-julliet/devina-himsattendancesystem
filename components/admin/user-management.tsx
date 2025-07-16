"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { toast } from "@/hooks/use-toast"
import { CheckCircle, XCircle, Search, UserPlus, UserCheck, UserX, RefreshCw, Loader2 } from "lucide-react"
import { getAllUsers, getPendingApprovals, approveUser, deactivateUser, reactivateUser } from "@/lib/firebase-admin"

export default function UserManagement() {
  const [users, setUsers] = useState([])
  const [pendingUsers, setPendingUsers] = useState([])
  const [filteredUsers, setFilteredUsers] = useState([])
  const [searchQuery, setSearchQuery] = useState("")
  const [roleFilter, setRoleFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [isLoading, setIsLoading] = useState(true)
  const [isActionLoading, setIsActionLoading] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)

  useEffect(() => {
    loadUsers()
  }, [])

  useEffect(() => {
    filterUsers()
  }, [users, searchQuery, roleFilter, statusFilter])

  const loadUsers = async () => {
    setIsLoading(true)
    try {
      // Load all users
      const usersResult = await getAllUsers()
      if (usersResult.success) {
        setUsers(usersResult.users)
      } else {
        toast({
          title: "Error loading users",
          description: usersResult.error,
          variant: "destructive",
        })
      }

      // Load pending approvals
      const pendingResult = await getPendingApprovals()
      if (pendingResult.success) {
        setPendingUsers(pendingResult.users)
      }
    } catch (error) {
      console.error("Error loading users:", error)
      toast({
        title: "Error loading users",
        description: "Failed to load user data. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const filterUsers = () => {
    let filtered = [...users]

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (user) =>
          user.firstName?.toLowerCase().includes(query) ||
          user.lastName?.toLowerCase().includes(query) ||
          user.email?.toLowerCase().includes(query) ||
          user.department?.toLowerCase().includes(query) ||
          user.school?.toLowerCase().includes(query),
      )
    }

    // Apply role filter
    if (roleFilter !== "all") {
      filtered = filtered.filter((user) => user.role === roleFilter)
    }

    // Apply status filter
    if (statusFilter === "active") {
      filtered = filtered.filter((user) => user.isActive && user.isApproved)
    } else if (statusFilter === "inactive") {
      filtered = filtered.filter((user) => !user.isActive)
    } else if (statusFilter === "pending") {
      filtered = filtered.filter((user) => !user.isApproved && user.isActive)
    }

    setFilteredUsers(filtered)
  }

  const handleApproveUser = async (userId) => {
    setIsActionLoading(true)
    try {
      const result = await approveUser(userId)
      if (result.success) {
        toast({
          title: "User approved",
          description: "User has been approved successfully.",
        })

        // Update local state
        setUsers((prevUsers) => prevUsers.map((user) => (user.id === userId ? { ...user, isApproved: true } : user)))
        setPendingUsers((prevUsers) => prevUsers.filter((user) => user.id !== userId))
      } else {
        toast({
          title: "Error approving user",
          description: result.error,
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error approving user:", error)
      toast({
        title: "Error approving user",
        description: "Failed to approve user. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsActionLoading(false)
    }
  }

  const handleDeactivateUser = async (userId) => {
    setIsActionLoading(true)
    try {
      const result = await deactivateUser(userId)
      if (result.success) {
        toast({
          title: "User deactivated",
          description: "User has been deactivated successfully.",
        })

        // Update local state
        setUsers((prevUsers) => prevUsers.map((user) => (user.id === userId ? { ...user, isActive: false } : user)))
      } else {
        toast({
          title: "Error deactivating user",
          description: result.error,
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error deactivating user:", error)
      toast({
        title: "Error deactivating user",
        description: "Failed to deactivate user. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsActionLoading(false)
    }
  }

  const handleReactivateUser = async (userId) => {
    setIsActionLoading(true)
    try {
      const result = await reactivateUser(userId)
      if (result.success) {
        toast({
          title: "User reactivated",
          description: "User has been reactivated successfully.",
        })

        // Update local state
        setUsers((prevUsers) => prevUsers.map((user) => (user.id === userId ? { ...user, isActive: true } : user)))
      } else {
        toast({
          title: "Error reactivating user",
          description: result.error,
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error reactivating user:", error)
      toast({
        title: "Error reactivating user",
        description: "Failed to reactivate user. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsActionLoading(false)
    }
  }

  const getUserStatusBadge = (user) => {
    if (!user.isActive) {
      return <Badge variant="destructive">Inactive</Badge>
    } else if (!user.isApproved) {
      return (
        <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-300">
          Pending
        </Badge>
      )
    } else {
      return (
        <Badge variant="default" className="bg-green-600">
          Active
        </Badge>
      )
    }
  }

  const getRoleBadge = (role) => {
    switch (role) {
      case "admin":
        return <Badge className="bg-purple-600">Administrator</Badge>
      case "teacher":
        return <Badge className="bg-blue-600">Teacher</Badge>
      case "monitor":
        return <Badge className="bg-teal-600">Monitor</Badge>
      case "delegate":
        return <Badge className="bg-amber-600">Delegate</Badge>
      default:
        return <Badge>{role}</Badge>
    }
  }

  return (
    <div className="space-y-6">
      <Card className="shadow-lg border-blue-100">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 border-b border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-blue-900">User Management</CardTitle>
              <CardDescription className="text-blue-700">Manage all users in the system</CardDescription>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                onClick={loadUsers}
                variant="outline"
                className="border-blue-300 text-blue-700 hover:bg-blue-50 bg-transparent"
                disabled={isLoading}
              >
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCw className="h-4 w-4 mr-2" />}
                Refresh
              </Button>
              <Dialog>
                <DialogTrigger asChild>
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                    <UserPlus className="h-4 w-4 mr-2" />
                    Add User
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New User</DialogTitle>
                    <DialogDescription>Create a new user account</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    {/* User creation form would go here */}
                    <p className="text-sm text-gray-500">
                      Users can register themselves through the sign-up page. As an administrator, you can approve their
                      accounts.
                    </p>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <Tabs defaultValue="all-users" className="space-y-4">
            <TabsList className="bg-blue-50 border border-blue-200">
              <TabsTrigger value="all-users" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
                All Users
              </TabsTrigger>
              <TabsTrigger
                value="pending-approval"
                className="data-[state=active]:bg-blue-600 data-[state=active]:text-white"
              >
                Pending Approval {pendingUsers.length > 0 && `(${pendingUsers.length})`}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="all-users" className="space-y-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                  <Input
                    placeholder="Search users..."
                    className="pl-8 border-blue-200 focus:border-blue-500"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Select value={roleFilter} onValueChange={setRoleFilter}>
                  <SelectTrigger className="w-full md:w-[180px] border-blue-200 focus:border-blue-500">
                    <SelectValue placeholder="Filter by role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Roles</SelectItem>
                    <SelectItem value="admin">Administrator</SelectItem>
                    <SelectItem value="teacher">Teacher</SelectItem>
                    <SelectItem value="monitor">Monitor</SelectItem>
                    <SelectItem value="delegate">Delegate</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full md:w-[180px] border-blue-200 focus:border-blue-500">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="pending">Pending Approval</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {isLoading ? (
                <div className="flex justify-center items-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                </div>
              ) : (
                <div className="border rounded-md">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Department</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers.length > 0 ? (
                        filteredUsers.map((user) => (
                          <TableRow key={user.id}>
                            <TableCell className="font-medium">
                              {user.firstName} {user.lastName}
                            </TableCell>
                            <TableCell>{user.email}</TableCell>
                            <TableCell>{getRoleBadge(user.role)}</TableCell>
                            <TableCell>{user.department || "-"}</TableCell>
                            <TableCell>{getUserStatusBadge(user)}</TableCell>
                            <TableCell>
                              <div className="flex space-x-2">
                                {!user.isApproved && user.isActive && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="border-green-300 text-green-700 hover:bg-green-50 bg-transparent"
                                    onClick={() => handleApproveUser(user.id)}
                                    disabled={isActionLoading}
                                  >
                                    <UserCheck className="h-4 w-4 mr-1" />
                                    Approve
                                  </Button>
                                )}
                                {user.isActive ? (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="border-red-300 text-red-700 hover:bg-red-50 bg-transparent"
                                    onClick={() => handleDeactivateUser(user.id)}
                                    disabled={isActionLoading}
                                  >
                                    <UserX className="h-4 w-4 mr-1" />
                                    Deactivate
                                  </Button>
                                ) : (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="border-blue-300 text-blue-700 hover:bg-blue-50 bg-transparent"
                                    onClick={() => handleReactivateUser(user.id)}
                                    disabled={isActionLoading}
                                  >
                                    <RefreshCw className="h-4 w-4 mr-1" />
                                    Reactivate
                                  </Button>
                                )}
                                <Dialog>
                                  <DialogTrigger asChild>
                                    <Button size="sm" variant="outline" onClick={() => setSelectedUser(user)}>
                                      View
                                    </Button>
                                  </DialogTrigger>
                                  <DialogContent>
                                    <DialogHeader>
                                      <DialogTitle>User Details</DialogTitle>
                                    </DialogHeader>
                                    {selectedUser && (
                                      <div className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                          <div>
                                            <Label>Name</Label>
                                            <div className="font-medium">
                                              {selectedUser.firstName} {selectedUser.lastName}
                                            </div>
                                          </div>
                                          <div>
                                            <Label>Email</Label>
                                            <div className="font-medium">{selectedUser.email}</div>
                                          </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                          <div>
                                            <Label>Role</Label>
                                            <div>{getRoleBadge(selectedUser.role)}</div>
                                          </div>
                                          <div>
                                            <Label>Status</Label>
                                            <div>{getUserStatusBadge(selectedUser)}</div>
                                          </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                          <div>
                                            <Label>School</Label>
                                            <div>{selectedUser.school || "-"}</div>
                                          </div>
                                          <div>
                                            <Label>Department</Label>
                                            <div>{selectedUser.department || "-"}</div>
                                          </div>
                                        </div>
                                        {selectedUser.role === "teacher" || selectedUser.role === "monitor" ? (
                                          <div>
                                            <Label>Employee ID</Label>
                                            <div>{selectedUser.employeeId || "-"}</div>
                                          </div>
                                        ) : selectedUser.role === "delegate" ? (
                                          <div className="grid grid-cols-2 gap-4">
                                            <div>
                                              <Label>Matricule Number</Label>
                                              <div>{selectedUser.matriculeNumber || "-"}</div>
                                            </div>
                                            <div>
                                              <Label>Class</Label>
                                              <div>{selectedUser.class || "-"}</div>
                                            </div>
                                          </div>
                                        ) : null}
                                        <div>
                                          <Label>Phone</Label>
                                          <div>{selectedUser.phone || "-"}</div>
                                        </div>
                                        <div>
                                          <Label>Address</Label>
                                          <div>{selectedUser.address || "-"}</div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                          <div>
                                            <Label>Date of Birth</Label>
                                            <div>{selectedUser.dateOfBirth || "-"}</div>
                                          </div>
                                          <div>
                                            <Label>Created At</Label>
                                            <div>{selectedUser.createdAt?.toDate?.().toLocaleDateString() || "-"}</div>
                                          </div>
                                        </div>
                                      </div>
                                    )}
                                  </DialogContent>
                                </Dialog>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                            {searchQuery || roleFilter !== "all" || statusFilter !== "all"
                              ? "No users match your search criteria"
                              : "No users found in the system"}
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              )}
            </TabsContent>

            <TabsContent value="pending-approval" className="space-y-4">
              {isLoading ? (
                <div className="flex justify-center items-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                </div>
              ) : (
                <div className="border rounded-md">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Department</TableHead>
                        <TableHead>Registered</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {pendingUsers.length > 0 ? (
                        pendingUsers.map((user) => (
                          <TableRow key={user.id}>
                            <TableCell className="font-medium">
                              {user.firstName} {user.lastName}
                            </TableCell>
                            <TableCell>{user.email}</TableCell>
                            <TableCell>{getRoleBadge(user.role)}</TableCell>
                            <TableCell>{user.department || "-"}</TableCell>
                            <TableCell>{user.createdAt?.toDate?.().toLocaleDateString() || "-"}</TableCell>
                            <TableCell>
                              <div className="flex space-x-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-green-300 text-green-700 hover:bg-green-50 bg-transparent"
                                  onClick={() => handleApproveUser(user.id)}
                                  disabled={isActionLoading}
                                >
                                  <CheckCircle className="h-4 w-4 mr-1" />
                                  Approve
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-red-300 text-red-700 hover:bg-red-50 bg-transparent"
                                  onClick={() => handleDeactivateUser(user.id)}
                                  disabled={isActionLoading}
                                >
                                  <XCircle className="h-4 w-4 mr-1" />
                                  Reject
                                </Button>
                                <Dialog>
                                  <DialogTrigger asChild>
                                    <Button size="sm" variant="outline" onClick={() => setSelectedUser(user)}>
                                      View
                                    </Button>
                                  </DialogTrigger>
                                  <DialogContent>
                                    <DialogHeader>
                                      <DialogTitle>User Details</DialogTitle>
                                    </DialogHeader>
                                    {selectedUser && (
                                      <div className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                          <div>
                                            <Label>Name</Label>
                                            <div className="font-medium">
                                              {selectedUser.firstName} {selectedUser.lastName}
                                            </div>
                                          </div>
                                          <div>
                                            <Label>Email</Label>
                                            <div className="font-medium">{selectedUser.email}</div>
                                          </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                          <div>
                                            <Label>Role</Label>
                                            <div>{getRoleBadge(selectedUser.role)}</div>
                                          </div>
                                          <div>
                                            <Label>Status</Label>
                                            <div>{getUserStatusBadge(selectedUser)}</div>
                                          </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                          <div>
                                            <Label>School</Label>
                                            <div>{selectedUser.school || "-"}</div>
                                          </div>
                                          <div>
                                            <Label>Department</Label>
                                            <div>{selectedUser.department || "-"}</div>
                                          </div>
                                        </div>
                                        {selectedUser.role === "teacher" || selectedUser.role === "monitor" ? (
                                          <div>
                                            <Label>Employee ID</Label>
                                            <div>{selectedUser.employeeId || "-"}</div>
                                          </div>
                                        ) : selectedUser.role === "delegate" ? (
                                          <div className="grid grid-cols-2 gap-4">
                                            <div>
                                              <Label>Matricule Number</Label>
                                              <div>{selectedUser.matriculeNumber || "-"}</div>
                                            </div>
                                            <div>
                                              <Label>Class</Label>
                                              <div>{selectedUser.class || "-"}</div>
                                            </div>
                                          </div>
                                        ) : null}
                                        <div>
                                          <Label>Phone</Label>
                                          <div>{selectedUser.phone || "-"}</div>
                                        </div>
                                        <div>
                                          <Label>Address</Label>
                                          <div>{selectedUser.address || "-"}</div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                          <div>
                                            <Label>Date of Birth</Label>
                                            <div>{selectedUser.dateOfBirth || "-"}</div>
                                          </div>
                                          <div>
                                            <Label>Created At</Label>
                                            <div>{selectedUser.createdAt?.toDate?.().toLocaleDateString() || "-"}</div>
                                          </div>
                                        </div>
                                      </div>
                                    )}
                                  </DialogContent>
                                </Dialog>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                            No pending approvals
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
