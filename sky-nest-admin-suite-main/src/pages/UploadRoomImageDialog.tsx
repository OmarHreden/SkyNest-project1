"use client"

import * as React from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/use-toast"
import { uploadRoomImage } from "@/services/roomApi"

export function UploadRoomImageDialog({ hotelId, roomId }: { hotelId: number, roomId: number }) {
    const [open, setOpen] = React.useState(false)
    const [file, setFile] = React.useState<File | null>(null)
    const [isUploading, setIsUploading] = React.useState(false)

    const handleUpload = async () => {
        if (!file) {
            toast({ title: "select image ", variant: "destructive" })
            return
        }

        if (!hotelId || !roomId) {
            console.error("missing data:", { hotelId, roomId })
            toast({ 
                title: "error", 
                description: "Hotel ID or Room ID is missing", 
                variant: "destructive" 
            })
            return
        }

        console.log("starting upload:", { hotelId, roomId, fileName: file.name, fileSize: file.size })
        
        setIsUploading(true)
        try {
            const result = await uploadRoomImage(hotelId, roomId, file)
            
            if (result) {
                console.log("upload successful:", result)
                toast({ title: "image uploaded succesfully" })
                setOpen(false)
                setFile(null)
                
                window.location.reload()
            } else {
                throw new Error("upload returned no result")
            }
        } catch (err: unknown) {
            console.error("upload error:", err)
            let errorMessage = "upload failed"
            if (err && typeof err === 'object' && 'response' in err && err.response && typeof err.response === 'object' && 'data' in err.response && err.response.data && typeof err.response.data === 'object' && 'message' in err.response.data) {
                errorMessage = String(err.response.data.message)
            } else if (err instanceof Error) {
                errorMessage = err.message
            }
            toast({ 
                title: "error uploading image", 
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
                    <DialogTitle>Upload Room Image</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    <Input 
                        type="file" 
                        accept="image/*" 
                        onChange={e => {
                            const selectedFile = e.target.files?.[0]
                            if (selectedFile) {
                                console.log("file selected:", selectedFile.name, selectedFile.size)
                                setFile(selectedFile)
                            }
                        }} 
                    />
                    <div className="text-sm text-muted-foreground">
                        Room ID: {roomId} | Hotel ID: {hotelId}
                    </div>
                    <Button onClick={handleUpload} disabled={isUploading || !file}>
                        {isUploading ? "Uploading..." : "Upload"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
