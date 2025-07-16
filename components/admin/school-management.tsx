"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { toast } from "@/hooks/use-toast"
import { Building, Plus, Edit, Trash2, Loader2, RefreshCw } from "lucide-react"
import { createSchool, getAllSchools, updateSchool, deleteSchool } from "@/lib/firebase-admin"

export default function SchoolManagement() {
  const [schools, setSchools] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isActionLoading, setIsActionLoading] = useState(false)
  const [selectedSchool, setSelectedSchool] = useState(null)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    address: "",
    phone: "",
    email: "",
    website: "",
  })

  useEffect(() => {
    loadSchools()
  }, [])

  const loadSchools = async () => {
    setIsLoading(true)
    try {
      const result = await getAllSchools()
      if (result.success) {
        setSchools(result.schools)
      } else {
        toast({
          title: "Error loading schools",
          description: result.error,
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error loading schools:", error)
      toast({
        title: "Error loading schools",
        description: "Failed to load school data. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateSchool = async (e) => {
    e.preventDefault()
    setIsActionLoading(true)

    try {
      const result = await createSchool(formData)
      if (result.success) {
        toast({
          title: "School created",
          description: "School has been created successfully.",
        })

        setIsCreateDialogOpen(false)
        setFormData({
          name: "",
          code: "",
          address: "",
          phone: "",
          email: "",
          website: "",
        })
        loadSchools()
      } else {
        toast({
          title: "Error creating school",
          description: result.error,
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error creating school:", error)
      toast({
        title: "Error creating school",
        description: "Failed to create school. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsActionLoading(false)
    }
  }

  const handleUpdateSchool = async (e) => {
    e.preventDefault()
    if (!selectedSchool) return

    setIsActionLoading(true)

    try {
      const result = await updateSchool(selectedSchool.id, formData)
      if (result.success) {
        toast({
          title: "School updated",
          description: "School has been updated successfully.",
        })

        setIsEditDialogOpen(false)
        setSelectedSchool(null)
        setFormData({
          name: "",
          code: "",
          address: "",
          phone: "",
          email: "",
          website: "",
        })
        loadSchools()
      } else {
        toast({
          title: "Error updating school",
          description: result.error,
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error updating school:", error)
      toast({
        title: "Error updating school",
        description: "Failed to update school. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsActionLoading(false)
    }
  }

  const handleDeleteSchool = async (schoolId) => {
    if (!confirm("Are you sure you want to delete this school? This action cannot be undone.")) {
      return
    }

    setIsActionLoading(true)

    try {
      const result = await deleteSchool(schoolId)
      if (result.success) {
        toast({
          title: "School deleted",
          description: "School has been deleted successfully.",
        })

        loadSchools()
      } else {
        toast({
          title: "Error deleting school",
          description: result.error,
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error deleting school:", error)
      toast({
        title: "Error deleting school",
        description: "Failed to delete school. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsActionLoading(false)
    }
  }

  const openEditDialog = (school) => {
    setSelectedSchool(school)
    setFormData({
      name: school.name || "",
      code: school.code || "",
      address: school.address || "",
      phone: school.phone || "",
      email: school.email || "",
      website: school.website || "",
    })
    setIsEditDialogOpen(true)
  }

  const resetForm = () => {
    setFormData({
      name: "",
      code: "",
      address: "",
      phone: "",
      email: "",
      website: "",
    })
    setSelectedSchool(null)
  }

  return (
    <div className="space-y-6">
      <Card className="shadow-lg border-blue-100">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 border-b border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-blue-900 flex items-center">
                <Building className="h-5 w-5 mr-2" />
                School Management
              </CardTitle>
              <CardDescription className="text-blue-700">Manage schools in the system</CardDescription>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                onClick={loadSchools}
                variant="outline"
                className="border-blue-300 text-blue-700 hover:bg-blue-50 bg-transparent"
                disabled={isLoading}
              >
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCw className="h-4 w-4 mr-2" />}
                Refresh
              </Button>
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white" onClick={resetForm}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add School
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Create New School</DialogTitle>
                    <DialogDescription>Add a new school to the system</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleCreateSchool} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="name">School Name *</Label>
                        <Input
                          id="name"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          required
                          className="border-blue-200 focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <Label htmlFor="code">School Code *</Label>
                        <Input
                          id="code"
                          value={formData.code}
                          onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                          required
                          className="border-blue-200 focus:border-blue-500"
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="address">Address</Label>
                      <Textarea
                        id="address"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        className="border-blue-200 focus:border-blue-500"
                        rows={2}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="phone">Phone</Label>
                        <Input
                          id="phone"
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          className="border-blue-200 focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="border-blue-200 focus:border-blue-500"
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="website">Website</Label>
                      <Input
                        id="website"
                        type="url"
                        value={formData.website}
                        onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                        className="border-blue-200 focus:border-blue-500"
                      />
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsCreateDialogOpen(false)}
                        disabled={isActionLoading}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={isActionLoading}>
                        {isActionLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                        Create School
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          {isLoading ? (
            <div className="flex justify-center items-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
          ) : (
            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>School Name</TableHead>
                    <TableHead>Code</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {schools.length > 0 ? (
                    schools.map((school) => (
                      <TableRow key={school.id}>
                        <TableCell className="font-medium">{school.name}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-300">
                            {school.code}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {school.phone && <div>📞 {school.phone}</div>}
                            {school.email && <div>✉️ {school.email}</div>}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={school.isActive ? "default" : "destructive"}
                            className={school.isActive ? "bg-green-600" : ""}
                          >
                            {school.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-blue-300 text-blue-700 hover:bg-blue-50 bg-transparent"
                              onClick={() => openEditDialog(school)}
                              disabled={isActionLoading}
                            >
                              <Edit className="h-4 w-4 mr-1" />
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-red-300 text-red-700 hover:bg-red-50 bg-transparent"
                              onClick={() => handleDeleteSchool(school.id)}
                              disabled={isActionLoading}
                            >
                              <Trash2 className="h-4 w-4 mr-1" />
                              Delete
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                        No schools found in the system
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit School</DialogTitle>
            <DialogDescription>Update school information</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdateSchool} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-name">School Name *</Label>
                <Input
                  id="edit-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="border-blue-200 focus:border-blue-500"
                />
              </div>
              <div>
                <Label htmlFor="edit-code">School Code *</Label>
                <Input
                  id="edit-code"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  required
                  className="border-blue-200 focus:border-blue-500"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="edit-address">Address</Label>
              <Textarea
                id="edit-address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="border-blue-200 focus:border-blue-500"
                rows={2}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-phone">Phone</Label>
                <Input
                  id="edit-phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="border-blue-200 focus:border-blue-500"
                />
              </div>
              <div>
                <Label htmlFor="edit-email">Email</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="border-blue-200 focus:border-blue-500"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="edit-website">Website</Label>
              <Input
                id="edit-website"
                type="url"
                value={formData.website}
                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                className="border-blue-200 focus:border-blue-500"
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditDialogOpen(false)}
                disabled={isActionLoading}
              >
                Cancel
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={isActionLoading}>
                {isActionLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Update School
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
