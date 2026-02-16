import { createFileRoute } from '@tanstack/react-router'
import { useMutation, useQuery } from 'convex/react'
import { api } from '../../convex/_generated/api'

export const Route = createFileRoute('/profile')({
  component: ProfilePage,
})

function ProfilePage() {
  const user = useQuery(api.auth.getUser)
  const updateProfileName = useMutation(api.auth.updateProfileName)
  const updatePassword = useMutation(api.auth.updatePassword)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const name = (formData.get('name') as string) || ''
    const error = document.getElementById('profile-error') as HTMLParagraphElement
    const success = document.getElementById('profile-success') as HTMLParagraphElement

    error.style.display = 'none'
    success.style.display = 'none'

    try {
      await updateProfileName({ name })
      success.textContent = 'Profile updated.'
      success.style.display = 'block'
    } catch (err: any) {
      error.textContent = err?.message || 'Failed to update profile'
      error.style.display = 'block'
    }
  }

  const handlePasswordSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const currentPassword = String(formData.get('currentPassword') || '')
    const newPassword = String(formData.get('newPassword') || '')
    const confirmPassword = String(formData.get('confirmPassword') || '')

    const error = document.getElementById('password-error') as HTMLParagraphElement
    const success = document.getElementById('password-success') as HTMLParagraphElement
    error.style.display = 'none'
    success.style.display = 'none'

    if (newPassword !== confirmPassword) {
      error.textContent = 'New passwords do not match'
      error.style.display = 'block'
      return
    }

    try {
      await updatePassword({ currentPassword, newPassword })
      ;(e.currentTarget as HTMLFormElement).reset()
      success.textContent = 'Password updated.'
      success.style.display = 'block'
    } catch (err: any) {
      error.textContent = err?.message || 'Failed to update password'
      error.style.display = 'block'
    }
  }

  if (user === undefined) {
    return <div className="container mx-auto py-16 max-w-md">Loading profile…</div>
  }

  if (!user) {
    return (
      <div className="container mx-auto py-16 max-w-md text-center">
        <h1 className="text-2xl font-bold mb-3">Profile</h1>
        <p className="text-muted-foreground">Please sign in to edit your profile.</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-16 max-w-md">
      <h1 className="text-2xl font-bold mb-6">Profile</h1>

      <p id="profile-error" className="text-red-500 mb-4" style={{ display: 'none' }}></p>
      <p id="profile-success" className="text-green-600 mb-4" style={{ display: 'none' }}></p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium mb-1">Display name</label>
          <input
            id="name"
            type="text"
            name="name"
            defaultValue={user.name || ''}
            placeholder="Your name"
            className="w-full p-2 border rounded"
            required
          />
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium mb-1">Email</label>
          <input
            id="email"
            type="email"
            value={user.email || ''}
            className="w-full p-2 border rounded bg-gray-50"
            readOnly
          />
        </div>

        <button type="submit" className="py-2 px-4 bg-black text-white rounded hover:bg-gray-800">
          Save changes
        </button>
      </form>

      <hr className="my-8" />

      <h2 className="text-xl font-bold mb-4">Change password</h2>
      <p id="password-error" className="text-red-500 mb-4" style={{ display: 'none' }}></p>
      <p id="password-success" className="text-green-600 mb-4" style={{ display: 'none' }}></p>

      <form onSubmit={handlePasswordSubmit} className="space-y-4">
        <div>
          <label htmlFor="currentPassword" className="block text-sm font-medium mb-1">Current password</label>
          <input
            id="currentPassword"
            type="password"
            name="currentPassword"
            className="w-full p-2 border rounded"
            required
          />
        </div>

        <div>
          <label htmlFor="newPassword" className="block text-sm font-medium mb-1">New password</label>
          <input
            id="newPassword"
            type="password"
            name="newPassword"
            minLength={8}
            className="w-full p-2 border rounded"
            required
          />
        </div>

        <div>
          <label htmlFor="confirmPassword" className="block text-sm font-medium mb-1">Confirm new password</label>
          <input
            id="confirmPassword"
            type="password"
            name="confirmPassword"
            minLength={8}
            className="w-full p-2 border rounded"
            required
          />
        </div>

        <button type="submit" className="py-2 px-4 bg-black text-white rounded hover:bg-gray-800">
          Update password
        </button>
      </form>
    </div>
  )
}
