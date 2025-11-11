"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "@/components/ui/use-toast"
import { updateRoomInfo } from "@/services/roomApi"

type Room = {
  id?: number;
  roomId?: number;
  room_type?: string;
  room_count?: number;
  status?: "Empty" | "Booking" | "Maintenance" | string;
  imageDTOList?: { imageUrl: string }[];
  basePrice?: number;
  currentPrice?: number;
  numberOfPerson?: number;
  numberOfBed?: number;
  isHasKitchen?: boolean;
  hotelName?: string;
  location?: string;
};

const formSchema = z.object({
    room_type: z.string().min(1, "Room type is required"),
    price: z.number().min(1, "Price is required"),
    room_count: z.number().min(1, "Room count required"),
    status: z.string().min(1, "Status required"),
})

type FormData = z.infer<typeof formSchema>

export function EditRoomDialog({ hotelId, roomData, onRoomUpdated }: { hotelId: number, roomData: Room, onRoomUpdated?: (room: Room) => void }) {
    const [open, setOpen] = React.useState(false)
    const [isSubmitting, setIsSubmitting] = React.useState(false)

    const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            room_type: roomData.room_type ?? "STANDARD",
            price: roomData.basePrice ?? 0,
            room_count: roomData.room_count ?? 1,
            status: typeof roomData.status === 'string' ? roomData.status : "Empty",
        }
    })

    const onSubmit = async (data: FormData) => {
        setIsSubmitting(true)
        try {
            const res = await updateRoomInfo(hotelId, roomData.roomId ?? roomData.id!, {
                room_type: data.room_type,
                price: data.price,
                room_count: data.room_count,
                status: data.status,
            })
            toast({
                title: "Room updated successfully",
            })
            onRoomUpdated?.(res.data)
            setOpen(false)
            reset()
        } catch (err: unknown) {
            console.error("Update room error:", err)
            toast({
                title: "Error updating room",
                description: err && typeof err === 'object' && 'response' in err && err.response && typeof err.response === 'object' && 'data' in err.response && err.response.data && typeof err.response.data === 'object' && 'message' in err.response.data ? String(err.response.data.message) : "Please try again.",
                variant: "destructive",
            })
        } finally {
          setIsSubmitting(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">Edit</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Edit Room</DialogTitle>
                    <DialogDescription>Modify the room details</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <Label>Room Type</Label>
                        <Input type="text" {...register("room_type")} />
                        {errors.room_type && <p className="text-red-500">{errors.room_type.message}</p>}
                    </div>
                    <div>
                        <Label>Price</Label>
                        <Input type="number" {...register("price", { valueAsNumber: true })} />
                    </div>
                    <div>
                        <Label>Room Count</Label>
                        <Input type="number" {...register("room_count", { valueAsNumber: true })} />
                    </div>
                    <div>
                        <Label>Status</Label>
                        <Input type="text" {...register("status")} />
                    </div>
                    <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Updating..." : "Update Room"}</Button>
                </form>
            </DialogContent>
        </Dialog>
    )
}
