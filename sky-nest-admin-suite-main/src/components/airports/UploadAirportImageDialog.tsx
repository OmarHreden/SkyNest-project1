"use client"

import * as React from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/use-toast"
import { uploadAirportImage } from "@/services/airportApi"

export function UploadAirportImageDialog({ airportId }: { airportId: number }) {
    const [open, setOpen] = React.useState(false)
    const [file, setFile] = React.useState<File | null>(null)
    const [isUploading, setIsUploading] = React.useState(false)

    const handleUpload = async () => {
        if (!file) {
            toast({ title: "Select an image first", variant: "destructive" })
            return
        }

        if (!airportId) {
            console.error(" Missing airportId:", airportId)
            toast({ 
                title: "Error", 
                description: "Airport ID is missing", 
                variant: "destructive" 
            })
            return
        }

        console.log("🔹 Starting airport image upload:", { airportId, fileName: file.name, fileSize: file.size })
        
        setIsUploading(true)
        try {
            const result = await uploadAirportImage(airportId, file)
            
            if (result) {
                console.log("  image upload successful:", result)
                toast({ title: "Airport image uploaded successfully" })
                setOpen(false)
                setFile(null)
                
                window.location.reload()
            } else {
                throw new Error("Upload returned no result")
            }
        } catch (err: unknown) {
            console.error(" Airport image upload error:", err)
            const errorMessage = err instanceof Error ? err.message : "Upload failed"
            toast({ 
                title: "Error uploading airport image", 
                description: errorMessage, 
                variant: "destructive" 
            })
        } finally {
            setIsUploading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="secondary" size="sm">Upload Image</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Upload Airport Image</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    <Input 
                        type="file" 
                        accept="image/*" 
                        onChange={e => {
                            const selectedFile = e.target.files?.[0]
                            if (selectedFile) {
                                console.log(" File selected:", selectedFile.name, selectedFile.size)
                                setFile(selectedFile)
                            }
                        }} 
                    />
                    <div className="text-sm text-muted-foreground">
                        Airport ID: {airportId}
                    </div>
                    <Button onClick={handleUpload} disabled={isUploading || !file}>
                        {isUploading ? "Uploading..." : "Upload"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}

