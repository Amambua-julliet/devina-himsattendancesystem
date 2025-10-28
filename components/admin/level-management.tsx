"use client"

import { useEffect, useState } from "react"
import { collection, getDocs, addDoc, updateDoc, doc, deleteDoc, query, where } from "firebase/firestore"
import { db as firestore } from "@/lib/firebase-config"
import type { Level, School } from "@/types/user"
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

export default function LevelManagement() {
  const [levels, setLevels] = useState<Level[]>([])
  const [schools, setSchools] = useState<School[]>([])
  const [loading, setLoading] = useState(true)
  const [newLevelName, setNewLevelName] = useState("")
  const [selectedSchoolId, setSelectedSchoolId] = useState("")
  const [editingLevel, setEditingLevel] = useState<Level | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      // Fetch schools
      const schoolsSnapshot = await getDocs(collection(firestore, "schools"))
      const schoolsData = schoolsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      })) as School[]
      setSchools(schoolsData)

      // Fetch levels
      const levelsSnapshot = await getDocs(collection(firestore, "levels"))
      const levelsData = levelsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      })) as Level[]
      setLevels(levelsData)
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to fetch data: ${error.message}`,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleAddLevel = async () => {
    if (!newLevelName) {
      toast({
        title: "Error",
        description: "Level name cannot be empty.",
        variant: "destructive",
      })
      return
    }

    if (!selectedSchoolId) {
      toast({
        title: "Error",
        description: "Please select a school.",
        variant: "destructive",
      })
      return
    }

    try {
      const newLevel = {
        name: newLevelName,
        schoolId: selectedSchoolId,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      
      await addDoc(collection(firestore, "levels"), newLevel)
      toast({
        title: "Success",
        description: "Level added successfully.",
      })
      setNewLevelName("")
      setSelectedSchoolId("")
      fetchData()
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to add level: ${error.message}`,
        variant: "destructive",
      })
    }
  }

  const handleUpdateLevel = async () => {
    if (!editingLevel || !editingLevel.name) {
      toast({
        title: "Error",
        description: "Level name cannot be empty.",
        variant: "destructive",
      })
      return
    }

    if (!editingLevel.schoolId) {
      toast({
        title: "Error",
        description: "Please select a school.",
        variant: "destructive",
      })
      return
    }

    try {
      await updateDoc(doc(firestore, "levels", editingLevel.id), {
        name: editingLevel.name,
        schoolId: editingLevel.schoolId,
        updatedAt: new Date(),
      })
      toast({
        title: "Success",
        description: "Level updated successfully.",
      })
      setEditingLevel(null)
      fetchData()
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to update level: ${error.message}`,
        variant: "destructive",
      })
    }
  }

  const handleDeleteLevel = async (id: string) => {
    try {
      // Check if level is used in any courses
      const coursesSnapshot = await getDocs(
        query(collection(firestore, "courses"), where("levelId", "==", id))
      )
      
      if (!coursesSnapshot.empty) {
        toast({
          title: "Error",
          description: "Cannot delete level that is used in courses.",
          variant: "destructive",
        })
        return
      }
      
      await deleteDoc(doc(firestore, "levels", id))
      toast({
        title: "Success",
        description: "Level deleted successfully.",
      })
      fetchData()
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to delete level: ${error.message}`,
        variant: "destructive",
      })
    }
  }

  const getSchoolName = (schoolId: string) => {
    const school = schools.find(s => s.id === schoolId)
    return school?.name || "Unknown"
  }

  if (loading) {
    return <div className="text-center py-8">Loading levels...</div>
  }

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">Level Management</h2>

      <Dialog>
        <DialogTrigger asChild>
          <Button className="mb-4">Add New Level</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Level</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="newLevelName" className="text-right">
                Name
              </Label>
              <Input
                id="newLevelName"
                value={newLevelName}
                onChange={(e) => setNewLevelName(e.target.value)}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="schoolSelect" className="text-right">
                School
              </Label>
              <select
                id="schoolSelect"
                value={selectedSchoolId}
                onChange={(e) => setSelectedSchoolId(e.target.value)}
                className="col-span-3 flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">Select a school</option>
                {schools.map((school) => (
                  <option key={school.id} value={school.id}>
                    {school.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleAddLevel}>Add Level</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>School</TableHead>
            <TableHead>Created At</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {levels.map((level) => (
            <TableRow key={level.id}>
              <TableCell>{level.name}</TableCell>
              <TableCell>{getSchoolName(level.schoolId)}</TableCell>
              <TableCell>{level.createdAt.toLocaleDateString()}</TableCell>
              <TableCell>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mr-2 bg-transparent"
                      onClick={() => setEditingLevel(level)}
                    >
                      Edit
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Edit Level</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="editLevelName" className="text-right">
                          Name
                        </Label>
                        <Input
                          id="editLevelName"
                          value={editingLevel?.name || ""}
                          onChange={(e) =>
                            setEditingLevel((prev) => (prev ? { ...prev, name: e.target.value } : null))
                          }
                          className="col-span-3"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="editSchoolSelect" className="text-right">
                          School
                        </Label>
                        <select
                          id="editSchoolSelect"
                          value={editingLevel?.schoolId || ""}
                          onChange={(e) =>
                            setEditingLevel((prev) => (prev ? { ...prev, schoolId: e.target.value } : null))
                          }
                          className="col-span-3 flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <option value="">Select a school</option>
                          {schools.map((school) => (
                            <option key={school.id} value={school.id}>
                              {school.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button onClick={handleUpdateLevel}>Save Changes</Button>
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
                        This action cannot be undone. This will permanently delete the level.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDeleteLevel(level.id)}>Delete</AlertDialogAction>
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