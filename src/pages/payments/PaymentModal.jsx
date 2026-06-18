import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { Input, Select, Textarea } from '../../components/ui/Input'
import { paymentService } from '../../services/paymentService'
import { merchantStallService } from '../../services/merchantStallService'
import { extractErrorMessage, formatDateInput } from '../../utils/formatters'

export const PaymentModal = ({ isOpen, onClose, editData, onSuccess }) => {
  const isEdit = !!editData
  const [merchantStalls, setMerchantStalls] = useState([])
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm()

  useEffect(() => {
    if (!isOpen) return
    const fetchOptions = async () => {
      try {
        const res = await merchantStallService.getAll({ limit: 200 })
        const d = res.data?.data
        setMerchantStalls(d?.data || d || [])
      } catch { /* ignore */ }
    }
    fetchOptions()
  }, [isOpen])

  useEffect(() => {
    if (isOpen) {
      reset(editData ? {
        merchant_stall_id: editData.merchant_stall_id,
        payment_date: formatDateInput(editData.payment_date),
        nominal: editData.nominal,
        metode_bayar: editData.metode_bayar,
        status: editData.status,
        catatan: editData.catatan,
      } : { metode_bayar: 'cash', status: 'lunas', payment_date: formatDateInput(new Date()) })
    }
  }, [isOpen, editData, reset])

  const onSubmit = async (data) => {
    try {
      const payload = { ...data, nominal: Number(data.nominal), merchant_stall_id: Number(data.merchant_stall_id) }
      if (isEdit) {
        await paymentService.update(editData.id, payload)
        toast.success('Pembayaran berhasil diperbarui')
      } else {
        await paymentService.create(payload)
        toast.success('Pembayaran berhasil dicatat')
      }
      onSuccess()
      onClose()
    } catch (err) {
      toast.error(extractErrorMessage(err))
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Pembayaran' : 'Tambah Pembayaran'} size="md">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Select label="Penempatan Lapak" required error={errors.merchant_stall_id?.message}
          {...register('merchant_stall_id', { required: 'Pilih penempatan lapak' })}>
          <option value="">Pilih pedagang & lapak</option>
          {merchantStalls.map((ms) => (
            <option key={ms.id} value={ms.id}>
              {ms.Merchant?.nama || `Merchant #${ms.merchant_id}`} — {ms.Stall?.stall_name || `Lapak #${ms.stall_id}`}
            </option>
          ))}
        </Select>

        <div className="grid grid-cols-2 gap-4">
          <Input label="Nominal (Rp)" type="number" required placeholder="0"
            error={errors.nominal?.message}
            {...register('nominal', { required: 'Nominal wajib diisi', min: { value: 1, message: 'Nominal harus > 0' } })} />
          <Input label="Tanggal Bayar" type="date" required error={errors.payment_date?.message}
            {...register('payment_date', { required: 'Tanggal wajib diisi' })} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Select label="Metode Bayar" required error={errors.metode_bayar?.message}
            {...register('metode_bayar', { required: 'Metode wajib dipilih' })}>
            <option value="cash">Cash</option>
            <option value="qris">QRIS</option>
          </Select>
          <Select label="Status" required error={errors.status?.message}
            {...register('status', { required: 'Status wajib dipilih' })}>
            <option value="lunas">Lunas</option>
            <option value="menunggak">Menunggak</option>
          </Select>
        </div>

        <Textarea label="Catatan" placeholder="Catatan pembayaran (opsional)"
          {...register('catatan')} />

        <div className="flex gap-3 pt-2">
          <Button variant="secondary" type="button" className="flex-1" onClick={onClose}>Batal</Button>
          <Button type="submit" className="flex-1" loading={isSubmitting}>{isEdit ? 'Simpan' : 'Catat'}</Button>
        </div>
      </form>
    </Modal>
  )
}
