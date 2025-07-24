"use client"

import { useEffect, useState } from "react"
import { addSchool, getAllSchools, updateSchool, deleteSchool } from "@/lib/firebase-firestore"
import type { School } from "@/types/user"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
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

export default function SchoolManagement() {
  const [schools, setSchools] = useState<School[]>([])
  const [loading, setLoading] = useState(true)
  const [newSchoolName, setNewSchoolName] = useState("")
  const [editingSchool, setEditingSchool] = useState<School | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    fetchSchools()
  }, [])

  const fetchSchools = async () => {
    setLoading(true)
    try {
      const schoolList = await getAllSchools()
      setSchools(schoolList)
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to fetch schools: ${error.message}`,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleAddSchool = async () => {
    if (!newSchoolName) {
      toast({
        title: "Error",
        description: "School name cannot be empty.",
        variant: "destructive",
      })
      return
    }
    try {
      await addSchool(newSchoolName) // Removed address
      toast({
        title: "Success",
        description: "School added successfully.",
      })
      setNewSchoolName("")
      fetchSchools()
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to add school: ${error.message}`,
        variant: "destructive",
      })
    }
  }

  const handleUpdateSchool = async () => {
    if (!editingSchool || !editingSchool.name) {
      toast({
        title: "Error",
        description: "School name cannot be empty.",
        variant: "destructive",
      })
      return
    }
    try {
      await updateSchool(editingSchool.id, {
        name: editingSchool.name,
      }) // Removed address
      toast({
        title: "Success",
        description: "School updated successfully.",
      })
      setEditingSchool(null)
      fetchSchools()
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to update school: ${error.message}`,
        variant: "destructive",
      })
    }
  }

  const handleDeleteSchool = async (id: string) => {
    try {
      await deleteSchool(id)
      toast({
        title: "Success",
        description: "School deleted successfully.",
      })
      fetchSchools()
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to delete school: ${error.message}`,
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return <div className="text-center py-8">Loading schools...</div>
  }

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">School Management</h2>

      <Dialog>
        <DialogTrigger asChild>
          <Button className="mb-4">Add New School</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New School</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="newSchoolName" className="text-right">
                Name
              </Label>
              <Input
                id="newSchoolName"
                value={newSchoolName}
                onChange={(e) => setNewSchoolName(e.target.value)}
                className="col-span-3"
              />
            </div>
            {/* Removed Address Field */}
          </div>
          <DialogFooter>
            <Button onClick={handleAddSchool}>Add School</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Created At</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {schools.map((school) => (
            <TableRow key={school.id}>
              <TableCell>{school.name}</TableCell>
              <TableCell>{school.createdAt.toLocaleDateString()}</TableCell>
              <TableCell>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mr-2 bg-transparent"
                      onClick={() => setEditingSchool(school)}
                    >
                      Edit
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Edit School</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="editSchoolName" className="text-right">
                          Name
                        </Label>
                        <Input
                          id="editSchoolName"
                          value={editingSchool?.name || ""}
                          onChange={(e) =>
                            setEditingSchool((prev) => (prev ? { ...prev, name: e.target.value } : null))
                          }
                          className="col-span-3"
                        />
                      </div>
                      {/* Removed Address Field */}
                    </div>
                    <DialogFooter>
                      <Button onClick={handleUpdateSchool}>Save Changes</Button>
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
                        This action cannot be undone. This will permanently delete the school and all associated
                        departments and courses.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDeleteSchool(school.id)}>Delete</AlertDialogAction>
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