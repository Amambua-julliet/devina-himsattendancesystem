// components/admin/school-management.tsx
"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MoreHorizontal, PlusCircle, Trash2, Edit } from "lucide-react"
import { getAllSchools, addSchool, updateSchool, deleteSchool } from "@/lib/firebase-firestore"
import type { School } from "@/types/user"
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

export default function SchoolManagement() {
  const [schools, setSchools] = useState<School[]>([])
  const [loading, setLoading] = useState(true)
  const [newSchoolName, setNewSchoolName] = useState("")
  const [newSchoolAddress, setNewSchoolAddress] = useState("")
  const [editingSchool, setEditingSchool] = useState<School | null>(null)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)

  useEffect(() => {
    fetchSchools()
  }, [])

  const fetchSchools = async () => {
    setLoading(true)
    const result = await getAllSchools()
    if (result.success && result.data) {
      setSchools(result.data)
    } else {
      toast({
        title: "Error",
        description: result.error || "Failed to load schools.",
        variant: "destructive",
      })
    }
    setLoading(false)
  }

  const handleAddSchool = async () => {
    if (!newSchoolName.trim() || !newSchoolAddress.trim()) {
      toast({
        title: "Input Required",
        description: "School name and address cannot be empty.",
        variant: "destructive",
      })
      return
    }
    const result = await addSchool(newSchoolName, newSchoolAddress)
    if (result.success) {
      toast({
        title: "Success",
        description: "School added successfully.",
      })
      setNewSchoolName("")
      setNewSchoolAddress("")
      setIsAddDialogOpen(false)
      fetchSchools()
    } else {
      toast({
        title: "Error",
        description: result.error || "Failed to add school.",
        variant: "destructive",
      })
    }
  }

  const handleEditClick = (school: School) => {
    setEditingSchool({ ...school }) // Create a copy to edit
    setIsEditDialogOpen(true)
  }

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (editingSchool) {
      setEditingSchool({ ...editingSchool, [e.target.id]: e.target.value })
    }
  }

  const handleUpdateSchool = async () => {
    if (!editingSchool || !editingSchool.id) return

    const { id, ...dataToUpdate } = editingSchool
    const result = await updateSchool(id, dataToUpdate)

    if (result.success) {
      toast({
        title: "Success",
        description: "School updated successfully.",
      })
      setIsEditDialogOpen(false)
      setEditingSchool(null)
      fetchSchools()
    } else {
      toast({
        title: "Error",
        description: result.error || "Failed to update school.",
        variant: "destructive",
      })
    }
  }

  const handleDeleteSchool = async (id: string) => {
    const result = await deleteSchool(id)
    if (result.success) {
      toast({
        title: "Success",
        description: "School deleted successfully.",
      })
      fetchSchools()
    } else {
      toast({
        title: "Error",
        description: result.error || "Failed to delete school.",
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>School Management</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Loading schools...</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-2xl font-bold">School Management</CardTitle>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="h-8 gap-1">
              <PlusCircle className="h-3.5 w-3.5" />
              <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Add School</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add New School</DialogTitle>
              <DialogDescription>Enter the details for the new school.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                  Name
                </Label>
                <Input
                  id="name"
                  value={newSchoolName}
                  onChange={(e) => setNewSchoolName(e.target.value)}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="address" className="text-right">
                  Address
                </Label>
                <Input
                  id="address"
                  value={newSchoolAddress}
                  onChange={(e) => setNewSchoolAddress(e.target.value)}
                  className="col-span-3"
                />
              </div>
            </div>
            <Button onClick={handleAddSchool}>Add School</Button>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Address</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {schools.map((school) => (
              <TableRow key={school.id}>
                <TableCell className="font-medium">{school.name}</TableCell>
                <TableCell>{school.address}</TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEditClick(school)}>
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
                              This action cannot be undone. This will permanently delete the school and all related
                              data.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDeleteSchool(school.id)}>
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

        {/* Edit School Dialog */}
        {editingSchool && (
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Edit School</DialogTitle>
                <DialogDescription>Make changes to the school details here.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="name" className="text-right">
                    Name
                  </Label>
                  <Input id="name" value={editingSchool.name} onChange={handleEditChange} className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="address" className="text-right">
                    Address
                  </Label>
                  <Input
                    id="address"
                    value={editingSchool.address}
                    onChange={handleEditChange}
                    className="col-span-3"
                  />
                </div>
              </div>
              <Button onClick={handleUpdateSchool}>Save changes</Button>
            </DialogContent>
          </Dialog>
        )}
      </CardContent>
    </Card>
  )
}
