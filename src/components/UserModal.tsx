'use client';

import { useState, useEffect, FormEvent } from 'react';
import type { User } from '@/lib/api/types';

interface UserModalProps {
  show: boolean;
  user: User | null;
  onClose: () => void;
  onSubmit: (data: any, id?: number) => void;
  isLoading: boolean;
}

export default function UserModal({ show, user, onClose, onSubmit, isLoading }: UserModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    password: '',
    confirmPassword: '',
    role: 'user',
  });

  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name,
        username: user.username,
        password: '',
        confirmPassword: '',
        role: user.role,
      });
    } else {
      setFormData({ name: '', username: '', password: '', confirmPassword: '', role: 'user' });
    }
    setValidationError('');
  }, [user, show]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setValidationError('');

    if (user) {
      // Update: password is optional
      if (formData.password && formData.password !== formData.confirmPassword) {
        setValidationError('Passwords do not match');
        return;
      }

      if (formData.password && formData.password.length < 6) {
        setValidationError('Password must be at least 6 characters');
        return;
      }

      const data: any = {
        name: formData.name,
        username: formData.username,
        role: formData.role,
      };

      if (formData.password) {
        data.password = formData.password;
      }

      onSubmit(data, user.id);
    } else {
      // Create: all fields required
      if (formData.password !== formData.confirmPassword) {
        setValidationError('Passwords do not match');
        return;
      }

      if (formData.password.length < 6) {
        setValidationError('Password must be at least 6 characters');
        return;
      }

      const data = {
        name: formData.name,
        username: formData.username,
        password: formData.password,
        role: formData.role,
      };

      onSubmit(data);
    }
  };

  if (!show) return null;

  return (
    <>
      <div className="modal show d-block" tabIndex={-1}>
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">{user ? 'Edit User' : 'Create New User'}</h5>
              <button type="button" className="btn-close" onClick={onClose}></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {validationError && (
                  <div className="alert alert-danger" role="alert">
                    {validationError}
                  </div>
                )}

                <div className="mb-3">
                  <label className="form-label">Full Name <span className="text-danger">*</span></label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    maxLength={100}
                    required
                  />
                  <small className="text-muted">Max 100 characters</small>
                </div>

                <div className="mb-3">
                  <label className="form-label">Username <span className="text-danger">*</span></label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    maxLength={50}
                    required
                  />
                  <small className="text-muted">Max 50 characters</small>
                </div>

                <div className="mb-3">
                  <label className="form-label">Role <span className="text-danger">*</span></label>
                  <select
                    className="form-select"
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    required
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label">
                    Password {!user && <span className="text-danger">*</span>}
                  </label>
                  <input
                    type="password"
                    className="form-control"
                    placeholder={user ? 'Leave empty to keep current password' : 'Enter password'}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required={!user}
                    maxLength={100}
                  />
                  <small className="text-muted">
                    {user ? 'Leave empty to keep current password' : 'Min 6 characters, max 100 characters'}
                  </small>
                </div>

                <div className="mb-3">
                  <label className="form-label">
                    Confirm Password {!user && <span className="text-danger">*</span>}
                  </label>
                  <input
                    type="password"
                    className="form-control"
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    required={!user || formData.password !== ''}
                    maxLength={100}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={onClose} disabled={isLoading}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Saving...
                    </>
                  ) : user ? (
                    'Update'
                  ) : (
                    'Create'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
      <div className="modal-backdrop show"></div>
    </>
  );
}
