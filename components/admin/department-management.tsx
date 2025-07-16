// components/admin/department-management.tsx
"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MoreHorizontal, PlusCircle, Trash2, Edit } from "lucide-react"
import {
  getAllDepartments,
  addDepartment,
  updateDepartment,
  deleteDepartment,
  getAllSchools,
} from "@/lib/firebase-firestore"
import type { Department, School } from "@/types/user"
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function DepartmentManagement() {
  const [departments, setDepartments] = useState<Department[]>([])
  const [schools, setSchools] = useState<School[]>([])
  const [loading, setLoading] = useState(true)
  const [newDepartmentName, setNewDepartmentName] = useState("")
  const [newDepartmentSchool, setNewDepartmentSchool] = useState("")
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(null)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    const [departmentsResult, schoolsResult] = await Promise.all([getAllDepartments(), getAllSchools()])

    if (departmentsResult.success && departmentsResult.data) {
      setDepartments(departmentsResult.data)
    } else {
      toast({
        title: "Error",
        description: departmentsResult.error || "Failed to load departments.",
        variant: "destructive",
      })
    }

    if (schoolsResult.success && schoolsResult.data) {
      setSchools(schoolsResult.data)
    } else {
      toast({
        title: "Error",
        description: schoolsResult.error || "Failed to load schools.",
        variant: "destructive",
      })
    }
    setLoading(false)
  }

  const handleAddDepartment = async () => {
    if (!newDepartmentName.trim() || !newDepartmentSchool.trim()) {
      toast({
        title: "Input Required",
        description: "Department name and school cannot be empty.",
        variant: "destructive",
      })
      return
    }
    const result = await addDepartment(newDepartmentName, newDepartmentSchool)
    if (result.success) {
      toast({
        title: "Success",
        description: "Department added successfully.",
      })
      setNewDepartmentName("")
      setNewDepartmentSchool("")
      setIsAddDialogOpen(false)
      fetchData()
    } else {
      toast({
        title: "Error",
        description: result.error || "Failed to add department.",
        variant: "destructive",
      })
    }
  }

  const handleEditClick = (department: Department) => {
    setEditingDepartment({ ...department }) // Create a copy to edit
    setIsEditDialogOpen(true)
  }

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (editingDepartment) {
      setEditingDepartment({ ...editingDepartment, [e.target.id]: e.target.value })
    }
  }

  const handleEditSchoolChange = (value: string) => {
    if (editingDepartment) {
      setEditingDepartment({ ...editingDepartment, schoolName: value })
    }
  }

  const handleUpdateDepartment = async () => {
    if (!editingDepartment || !editingDepartment.id) return

    const { id, ...dataToUpdate } = editingDepartment
    const result = await updateDepartment(id, dataToUpdate)

    if (result.success) {
      toast({
        title: "Success",
        description: "Department updated successfully.",
      })
      setIsEditDialogOpen(false)
      setEditingDepartment(null)
      fetchData()
    } else {
      toast({
        title: "Error",
        description: result.error || "Failed to update department.",
        variant: "destructive",
      })
    }
  }

  const handleDeleteDepartment = async (id: string) => {
    const result = await deleteDepartment(id)
    if (result.success) {
      toast({
        title: "Success",
        description: "Department deleted successfully.",
      })
      fetchData()
    } else {
      toast({
        title: "Error",
        description: result.error || "Failed to delete department.",
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Department Management</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Loading departments...</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-2xl font-bold">Department Management</CardTitle>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="h-8 gap-1">
              <PlusCircle className="h-3.5 w-3.5" />
              <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Add Department</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add New Department</DialogTitle>
              <DialogDescription>Enter the details for the new department.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                  Name
                </Label>
                <Input
                  id="name"
                  value={newDepartmentName}
                  onChange={(e) => setNewDepartmentName(e.target.value)}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="school" className="text-right">
                  School
                </Label>
                <Select value={newDepartmentSchool} onValueChange={setNewDepartmentSchool}>
                  <SelectTrigger id="school" className="col-span-3">
                    <SelectValue placeholder="Select school" />
                  </SelectTrigger>
                  <SelectContent>
                    {schools.map((school) => (
                      <SelectItem key={school.id} value={school.name}>
                        {school.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button onClick={handleAddDepartment}>Add Department</Button>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>School</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {departments.map((department) => (
              <TableRow key={department.id}>
                <TableCell className="font-medium">{department.name}</TableCell>
                <TableCell>{department.schoolName}</TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEditClick(department)}>
                        <Edit className="mr-2 h-4 w-4" /> Edit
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
                              This action cannot be undone. This will permanently delete the department and all related
                              data.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDeleteDepartment(department.id)}>
                              Continue
                            </AlertDialogAction>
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

        {/* Edit Department Dialog */}
        {editingDepartment && (
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Edit Department</DialogTitle>
                <DialogDescription>Make changes to the department details here.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="name" className="text-right">
                    Name
                  </Label>
                  <Input id="name" value={editingDepartment.name} onChange={handleEditChange} className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="schoolName" className="text-right">
                    School
                  </Label>
                  <Select value={editingDepartment.schoolName} onValueChange={handleEditSchoolChange}>
                    <SelectTrigger id="schoolName" className="col-span-3">
                      <SelectValue placeholder="Select school" />
                    </SelectTrigger>
                    <SelectContent>
                      {schools.map((school) => (
                        <SelectItem key={school.id} value={school.name}>
                          {school.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button onClick={handleUpdateDepartment}>Save changes</Button>
            </DialogContent>
          </Dialog>
        )}
      </CardContent>
    </Card>
  )
}
