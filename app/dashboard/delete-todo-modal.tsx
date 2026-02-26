import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Todo } from '@/types/todo'
import axios from 'axios'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

const DeleteTodoModal = ({ modalData, setModalData }: { modalData: Todo | null; setModalData: (todo: Todo | null) => void }) => {
    const [isDeleting, setIsDeleting] = useState(false)
    const router = useRouter()
    const [open, setOpen] = useState(false)

    useEffect(() => {
        setOpen(modalData !== null)
    }, [modalData])

    if (!modalData) {
        return null
    }

    const handleDelete = async () => {
        setIsDeleting(true)

        try {
            const response = await axios.delete(`/api/todos/${modalData?._id}`)

            if (response.status !== 200) {
                console.error('Failed to delete todo:', response.data.error)
                return
            }

            setModalData(null)

            router.refresh()
        } catch (error) {
            console.error(error)
        } finally {
            setIsDeleting(false)
        }
    }

    return (
        <AlertDialog open={open} onOpenChange={setOpen}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Delete this todo?</AlertDialogTitle>
                    <AlertDialogDescription>This will hide the todo from your list. You can’t undo this action from the UI.</AlertDialogDescription>
                </AlertDialogHeader>

                <AlertDialogFooter>
                    <AlertDialogCancel onClick={() => setModalData(null)} disabled={isDeleting}>
                        Cancel
                    </AlertDialogCancel>
                    <AlertDialogAction
                        onClick={event => {
                            event.preventDefault()
                            handleDelete()
                        }}
                        variant='destructive'
                        disabled={isDeleting}
                    >
                        {isDeleting ? 'Deleting...' : 'Delete'}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}

export default DeleteTodoModal
