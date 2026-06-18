import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { Input, Textarea } from '../../components/ui/Input'
import { zoneService } from '../../services/zoneService'
import { extractErrorMessage } from '../../utils/formatters'

export const ZoneModal = ({ isOpen, onClose, editData, onSuccess }) => {
  const isEdit = !!editData
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm()

  useEffect(() => {
    if (isOpen) {
      reset(editData ? { nama: editData.nama, keterangan: editData.keterangan } : {})
    }
  }, [isOpen, editData, reset])

  const onSubmit = async (data) => {
    try {
      if (isEdit) {
        await zoneService.update(editData.id, data)
        toast.success('Zona berhasil diperbarui')
      } else {
        await zoneService.create(data)
        toast.success('Zona berhasil ditambahkan')
      }
      onSuccess()
      onClose()
    } catch (err) {
      toast.error(extractErrorMessage(err))
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Zona' : 'Tambah Zona'} size="sm">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Nama Zona"
          required
          placeholder="Contoh: Zona Merah"
          error={errors.nama?.message}
          {...register('nama', { required: 'Nama zona wajib diisi' })}
        />
        <Textarea
          label="Keterangan"
          placeholder="Deskripsi zona..."
          error={errors.keterangan?.message}
          {...register('keterangan')}
        />
        <div className="flex gap-3 pt-2">
          <Button variant="secondary" type="button" className="flex-1" onClick={onClose}>Batal</Button>
          <Button type="submit" className="flex-1" loading={isSubmitting}>
            {isEdit ? 'Simpan' : 'Tambah'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
