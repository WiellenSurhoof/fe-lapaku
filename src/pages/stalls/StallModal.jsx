import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { Input, Select } from '../../components/ui/Input'
import { stallService } from '../../services/stallService'
import { zoneService } from '../../services/zoneService'
import { extractErrorMessage } from '../../utils/formatters'

export const StallModal = ({ isOpen, onClose, editData, onSuccess }) => {
  const isEdit = !!editData
  const [zones, setZones] = useState([])
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm()

  useEffect(() => {
    const fetchZones = async () => {
      try {
        const res = await zoneService.getAll({ limit: 100 })
        const d = res.data?.data
        setZones(d?.data || d || [])
      } catch { /* ignore */ }
    }
    if (isOpen) fetchZones()
  }, [isOpen])

  useEffect(() => {
    if (isOpen) {
      reset(editData ? {
        stall_number: editData.stall_number,
        zone_id: editData.zone_id,
        panjang_m: editData.panjang_m,
        lebar_m: editData.lebar_m,
        status: editData.status,
      } : { status: 'kosong' })
    }
  }, [isOpen, editData, reset])

  const onSubmit = async (data) => {
    try {
      const payload = {
        ...data,
        panjang_m: Number(data.panjang_m),
        lebar_m: Number(data.lebar_m),
        zone_id: Number(data.zone_id),
      }
      if (isEdit) {
        await stallService.update(editData.id, payload)
        toast.success('Lapak berhasil diperbarui')
      } else {
        await stallService.create(payload)
        toast.success('Lapak berhasil ditambahkan')
      }
      onSuccess()
      onClose()
    } catch (err) {
      toast.error(extractErrorMessage(err))
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Lapak' : 'Tambah Lapak'} size="md">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Nomor Lapak"
            required
            placeholder="Contoh: A-01"
            error={errors.stall_number?.message}
            {...register('stall_number', { required: 'Nomor lapak wajib diisi' })}
          />
          <Select
            label="Zona"
            required
            error={errors.zone_id?.message}
            {...register('zone_id', { required: 'Zona wajib dipilih' })}
          >
            <option value="">Pilih zona</option>
            {zones.map((z) => (
              <option key={z.id} value={z.id}>{z.nama}</option>
            ))}
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Panjang (m)"
            type="number"
            required
            placeholder="0"
            step="0.1"
            min="0"
            error={errors.panjang_m?.message}
            {...register('panjang_m', { required: 'Panjang wajib diisi' })}
          />
          <Input
            label="Lebar (m)"
            type="number"
            required
            placeholder="0"
            step="0.1"
            min="0"
            error={errors.lebar_m?.message}
            {...register('lebar_m', { required: 'Lebar wajib diisi' })}
          />
        </div>

        <Select
          label="Status"
          required
          error={errors.status?.message}
          {...register('status', { required: 'Status wajib dipilih' })}
        >
          <option value="kosong">Kosong</option>
          <option value="ditempati">Ditempati</option>
        </Select>

        <div className="flex gap-3 pt-2">
          <Button variant="secondary" type="button" className="flex-1" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" className="flex-1" loading={isSubmitting}>
            {isEdit ? 'Simpan' : 'Tambah'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
