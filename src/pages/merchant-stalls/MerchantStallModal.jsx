import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { Input, Select } from '../../components/ui/Input'
import { merchantStallService } from '../../services/merchantStallService'
import { merchantService } from '../../services/merchantService'
import { stallService } from '../../services/stallService'
import { extractErrorMessage, formatDateInput } from '../../utils/formatters'

export const MerchantStallModal = ({ isOpen, onClose, editData, onSuccess }) => {
  const isEdit = !!editData
  const [merchants, setMerchants] = useState([])
  const [stalls, setStalls] = useState([])
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm()

  useEffect(() => {
    if (!isOpen) return
    const fetchOptions = async () => {
      try {
        const [mRes, sRes] = await Promise.all([
          merchantService.getAll({ limit: 100 }),
          stallService.getAll({ limit: 100, status: isEdit ? undefined : 'kosong' }),
        ])
        const mData = mRes.data?.data
        const sData = sRes.data?.data
        setMerchants(mData?.data || mData || [])
        setStalls(sData?.data || sData || [])
      } catch { /* ignore */ }
    }
    fetchOptions()
  }, [isOpen, isEdit])

  useEffect(() => {
    if (isOpen) {
      reset(editData ? {
        merchant_id: editData.merchant_id,
        stall_id: editData.stall_id,
        start_date: formatDateInput(editData.start_date),
        end_date: formatDateInput(editData.end_date),
      } : {})
    }
  }, [isOpen, editData, reset])

  const onSubmit = async (data) => {
    try {
      const payload = {
        merchant_id: Number(data.merchant_id),
        stall_id: Number(data.stall_id),
        start_date: data.start_date,
        end_date: data.end_date || null,
      }
      if (isEdit) {
        await merchantStallService.update(editData.id, payload)
        toast.success('Penempatan berhasil diperbarui')
      } else {
        await merchantStallService.create(payload)
        toast.success('Pedagang berhasil ditempatkan')
      }
      onSuccess()
      onClose()
    } catch (err) {
      toast.error(extractErrorMessage(err))
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Penempatan' : 'Assign Lapak ke Pedagang'} size="md">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Select label="Pedagang" required error={errors.merchant_id?.message}
          {...register('merchant_id', { required: 'Pedagang wajib dipilih' })}>
          <option value="">Pilih pedagang</option>
          {merchants.map((m) => <option key={m.id} value={m.id}>{m.nama}</option>)}
        </Select>

        <Select label="Lapak" required error={errors.stall_id?.message}
          {...register('stall_id', { required: 'Lapak wajib dipilih' })}>
          <option value="">Pilih lapak</option>
          {stalls.map((s) => (
            <option key={s.id} value={s.id}>
              {s.stall_number} — {s.Zone?.nama || s.zone?.nama || ''} ({s.status})
            </option>
          ))}
        </Select>

        <div className="grid grid-cols-2 gap-4">
          <Input label="Tanggal Mulai" type="date" required error={errors.start_date?.message}
            {...register('start_date', { required: 'Tanggal mulai wajib diisi' })} />
          <Input label="Tanggal Selesai" type="date" error={errors.end_date?.message}
            {...register('end_date')} />
        </div>

        <div className="flex gap-3 pt-2">
          <Button variant="secondary" type="button" className="flex-1" onClick={onClose}>Batal</Button>
          <Button type="submit" className="flex-1" loading={isSubmitting}>{isEdit ? 'Simpan' : 'Assign'}</Button>
        </div>
      </form>
    </Modal>
  )
}
