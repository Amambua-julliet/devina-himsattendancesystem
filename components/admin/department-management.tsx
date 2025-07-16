"use client"
import { useState, useEffect } from "react"
import type { Department, School } from "@/types/user"
import {
  getAllDepartments,
  addDepartment,
  updateDepartment,
  deleteDepartment,
  getAllSchools,
} from "@/lib/firebase-firestore"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import { PlusCircle, Trash2, Edit } from "lucide-react"

export default function DepartmentManagement() {
  const [departments, setDepartments] = useState<Department[]>([])
  const [schools, setSchools] = useState<School[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [newDepartmentName, setNewDepartmentName] = useState("")
  const [newDepartmentSchoolId, setNewDepartmentSchoolId] = useState("")
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null)
  const [editDepartmentName, setEditDepartmentName] = useState("")
  const [editDepartmentSchoolId, setEditDepartmentSchoolId] = useState("")
  const { toast } = useToast()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    setError(null)
    try {
      const [fetchedDepartments, fetchedSchools] = await Promise.all([getAllDepartments(), getAllSchools()])
      setDepartments(fetchedDepartments)
      setSchools(fetchedSchools)
    } catch (err: any) {
      console.error("Error fetching data:", err)
      setError(err.message || "Failed to fetch data.")
      toast({
        title: "Error",
        description: err.message || "Failed to fetch data.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleAddDepartment = async () => {
    if (!newDepartmentName || !newDepartmentSchoolId) {
      toast({
        title: "Error",
        description: "Department name and school must be selected.",
        variant: "destructive",
      })
      return
    }
    try {
      await addDepartment(newDepartmentName, newDepartmentSchoolId)
      toast({
        title: "Success",
        description: "Department added successfully.",
      })
      setIsAddDialogOpen(false)
      setNewDepartmentName("")
      setNewDepartmentSchoolId("")
      fetchData()
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to add department.",
        variant: "destructive",
      })
    }
  }

  const handleEditClick = (department: Department) => {
    setSelectedDepartment(department)
    setEditDepartmentName(department.name)
    setEditDepartmentSchoolId(department.schoolId)
    setIsEditDialogOpen(true)
  }

  const handleSaveDepartment = async () => {
    if (!selectedDepartment || !editDepartmentName || !editDepartmentSchoolId) {
      toast({
        title: "Error",
        description: "Department name and school must be selected.",
        variant: "destructive",
      })
      return
    }
    try {
      await updateDepartment(selectedDepartment.id, {
        name: editDepartmentName,
        schoolId: editDepartmentSchoolId,
      })
      toast({
        title: "Success",
        description: "Department updated successfully.",
      })
      setIsEditDialogOpen(false)
      fetchData()
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to update department.",
        variant: "destructive",
      })
    }
  }

  const handleDeleteDepartment = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this department? This will also affect associated courses.")) {
      try {
        await deleteDepartment(id)
        toast({
          title: "Success",
          description: "Department deleted successfully.",
        })
        fetchData()
      } catch (err: any) {
        toast({
          title: "Error",
          description: err.message || "Failed to delete department.",
          variant: "destructive",
        })
      }
    }
  }

  const getSchoolName = (schoolId: string) => {
    const school = schools.find((s) => s.id === schoolId)
    return school ? school.name : "N/A"
  }

  if (loading) {
    return <div className="text-center py-8">Loading departments...</div>
  }

  if (error) {
    return <div className="text-center py-8 text-red-500">Error: {error}</div>
  }

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Department Management</h1>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Department
        </Button>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>School</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {departments.map((department) => (
              <TableRow key={department.id}>
                <TableCell>{department.name}</TableCell>
                <TableCell>{getSchoolName(department.schoolId)}</TableCell>
                <TableCell className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleEditClick(department)}>
                    <Edit className="h-4 w-4" />
                    <span className="sr-only">Edit</span>
                  </Button>
                  <Button variant="destructive" size="sm" onClick={() => handleDeleteDepartment(department.id)}>
                    <Trash2 className="h-4 w-4" />
                    <span className="sr-only">Delete</span>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Add Department Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add New Department</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="newDepartmentName" className="text-right">
                Name
              </Label>
              <Input
                id="newDepartmentName"
                value={newDepartmentName}
                onChange={(e) => setNewDepartmentName(e.target.value)}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="newDepartmentSchool" className="text-right">
                School
              </Label>
              <Select value={newDepartmentSchoolId} onValueChange={setNewDepartmentSchoolId}>
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select a school" />
                </SelectTrigger>
                <SelectContent>
                  {schools.map((school) => (
                    <SelectItem key={school.id} value={school.id}>
                      {school.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddDepartment}>Add Department</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Department Dialog */}
      {selectedDepartment && (
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Edit Department</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="editDepartmentName" className="text-right">
                  Name
                </Label>
                <Input
                  id="editDepartmentName"
                  value={editDepartmentName}
                  onChange={(e) => setEditDepartmentName(e.target.value)}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="editDepartmentSchool" className="text-right">
                  School
                </Label>
                <Select value={editDepartmentSchoolId} onValueChange={setEditDepartmentSchoolId}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select a school" />
                  </SelectTrigger>
                  <SelectContent>
                    {schools.map((school) => (
                      <SelectItem key={school.id} value={school.id}>
                        {school.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSaveDepartment}>Save changes</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
