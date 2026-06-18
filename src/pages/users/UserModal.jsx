import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { Input, Select } from '../../components/ui/Input'
import { userService } from '../../services/userService'
import { extractErrorMessage } from '../../utils/formatters'

export const UserModal = ({ isOpen, onClose, editData, onSuccess }) => {
  const isEdit = !!editData

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm()

  useEffect(() => {
    if (isOpen) {
      if (editData) {
        reset({
          nama: editData.nama,
          username: editData.username,
          nik: editData.nik,
          no_hp: editData.no_hp,
          alamat: editData.alamat,
          role: editData.role,
        })
      } else {
        reset({})
      }
    }
  }, [isOpen, editData, reset])

  const onSubmit = async (data) => {
    try {
      const formData = new FormData()
      Object.entries(data).forEach(([k, v]) => {
        if (k === 'image') {
          if (v && v[0]) formData.append('image', v[0])
        } else if (v !== undefined && v !== '') {
          formData.append(k, v)
        }
      })

      if (isEdit) {
        await userService.update(editData.id, formData)
        toast.success('User berhasil diperbarui')
      } else {
        await userService.create(formData)
        toast.success('User berhasil ditambahkan')
      }
      onSuccess()
      onClose()
    } catch (err) {
      toast.error(extractErrorMessage(err))
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Edit User' : 'Tambah User'}
      size="md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Nama Lengkap"
            required
            placeholder="Nama lengkap"
            error={errors.nama?.message}
            {...register('nama', { required: 'Nama wajib diisi' })}
          />
          <Input
            label="Username"
            required
            placeholder="Username"
            error={errors.username?.message}
            {...register('username', { required: 'Username wajib diisi' })}
          />
        </div>

        {!isEdit && (
          <Input
            label="Password"
            type="password"
            required
            placeholder="Password"
            error={errors.password?.message}
            {...register('password', { required: 'Password wajib diisi' })}
          />
        )}

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="NIK"
            placeholder="16 digit NIK"
            error={errors.nik?.message}
            {...register('nik')}
          />
          <Input
            label="No. HP"
            placeholder="08xxxxxxxxxx"
            error={errors.no_hp?.message}
            {...register('no_hp')}
          />
        </div>

        <Input
          label="Alamat"
          placeholder="Alamat lengkap"
          error={errors.alamat?.message}
          {...register('alamat')}
        />

        <Select
          label="Role"
          required
          error={errors.role?.message}
          {...register('role', { required: 'Role wajib dipilih' })}
        >
          <option value="">Pilih role</option>
          <option value="admin">Admin</option>
          <option value="staff">Staff</option>
        </Select>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Foto</label>
          <input
            type="file"
            accept="image/*"
            className="w-full text-sm text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
            {...register('image')}
          />
        </div>

        <div className="flex gap-3 pt-2">
          <Button variant="secondary" type="button" className="flex-1" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" className="flex-1" loading={isSubmitting}>
            {isEdit ? 'Simpan Perubahan' : 'Tambah User'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
