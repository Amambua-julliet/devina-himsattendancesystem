"use client"
import { useState, useEffect } from "react"
import type { School } from "@/types/user"
import { addSchool, getAllSchools, updateSchool, deleteSchool } from "@/lib/firebase-firestore"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import { PlusCircle, Trash2, Edit } from "lucide-react"

export function SchoolManagement() {
  const [schools, setSchools] = useState<School[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [newSchoolName, setNewSchoolName] = useState("")
  const [newSchoolAddress, setNewSchoolAddress] = useState("")
  const [selectedSchool, setSelectedSchool] = useState<School | null>(null)
  const [editSchoolName, setEditSchoolName] = useState("")
  const [editSchoolAddress, setEditSchoolAddress] = useState("")
  const { toast } = useToast()

  useEffect(() => {
    fetchSchools()
  }, [])

  const fetchSchools = async () => {
    setLoading(true)
    setError(null)
    try {
      const fetchedSchools = await getAllSchools()
      setSchools(fetchedSchools)
    } catch (err: any) {
      setError(err.message || "Failed to fetch schools.")
      toast({
        title: "Error",
        description: err.message || "Failed to fetch schools.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleAddSchool = async () => {
    if (!newSchoolName || !newSchoolAddress) {
      toast({
        title: "Error",
        description: "School name and address cannot be empty.",
        variant: "destructive",
      })
      return
    }
    try {
      await addSchool(newSchoolName, newSchoolAddress)
      toast({
        title: "Success",
        description: "School added successfully.",
      })
      setIsAddDialogOpen(false)
      setNewSchoolName("")
      setNewSchoolAddress("")
      fetchSchools()
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to add school.",
        variant: "destructive",
      })
    }
  }

  const handleEditClick = (school: School) => {
    setSelectedSchool(school)
    setEditSchoolName(school.name)
    setEditSchoolAddress(school.address)
    setIsEditDialogOpen(true)
  }

  const handleSaveSchool = async () => {
    if (!selectedSchool || !editSchoolName || !editSchoolAddress) {
      toast({
        title: "Error",
        description: "School name and address cannot be empty.",
        variant: "destructive",
      })
      return
    }
    try {
      await updateSchool(selectedSchool.id, { name: editSchoolName, address: editSchoolAddress })
      toast({
        title: "Success",
        description: "School updated successfully.",
      })
      setIsEditDialogOpen(false)
      fetchSchools()
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to update school.",
        variant: "destructive",
      })
    }
  }

  const handleDeleteSchool = async (id: string) => {
    if (
      window.confirm(
        "Are you sure you want to delete this school? This will also affect associated departments and courses.",
      )
    ) {
      try {
        await deleteSchool(id)
        toast({
          title: "Success",
          description: "School deleted successfully.",
        })
        fetchSchools()
      } catch (err: any) {
        toast({
          title: "Error",
          description: err.message || "Failed to delete school.",
          variant: "destructive",
        })
      }
    }
  }

  if (loading) {
    return <div className="text-center py-8">Loading schools...</div>
  }

  if (error) {
    return <div className="text-center py-8 text-red-500">Error: {error}</div>
  }

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">School Management</h1>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <PlusCircle className="mr-2 h-4 w-4" /> Add School
        </Button>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Address</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {schools.map((school) => (
              <TableRow key={school.id}>
                <TableCell>{school.name}</TableCell>
                <TableCell>{school.address}</TableCell>
                <TableCell className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleEditClick(school)}>
                    <Edit className="h-4 w-4" />
                    <span className="sr-only">Edit</span>
                  </Button>
                  <Button variant="destructive" size="sm" onClick={() => handleDeleteSchool(school.id)}>
                    <Trash2 className="h-4 w-4" />
                    <span className="sr-only">Delete</span>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Add School Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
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
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="newSchoolAddress" className="text-right">
                Address
              </Label>
              <Input
                id="newSchoolAddress"
                value={newSchoolAddress}
                onChange={(e) => setNewSchoolAddress(e.target.value)}
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddSchool}>Add School</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit School Dialog */}
      {selectedSchool && (
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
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
                  value={editSchoolName}
                  onChange={(e) => setEditSchoolName(e.target.value)}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="editSchoolAddress" className="text-right">
                  Address
                </Label>
                <Input
                  id="editSchoolAddress"
                  value={editSchoolAddress}
                  onChange={(e) => setEditSchoolAddress(e.target.value)}
                  className="col-span-3"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSaveSchool}>Save changes</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
