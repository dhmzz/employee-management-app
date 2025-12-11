'use client';

import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import type { Employee } from '@/lib/api/types';

interface EmployeeModalProps {
  show: boolean;
  employee: Employee | null;
  onClose: () => void;
  onSubmit: (data: any, noreg?: string) => void;
  isLoading: boolean;
}

export default function EmployeeModal({ show, employee, onClose, onSubmit, isLoading }: EmployeeModalProps) {
  const [formData, setFormData] = useState({
    noreg: '',
    name: '',
    email: '',
    phone: '',
    position: '',
  });
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>('');

  useEffect(() => {
    if (employee) {
      setFormData({
        noreg: employee.noreg,
        name: employee.name,
        email: employee.email,
        phone: employee.phone,
        position: employee.position,
      });
      setPhotoPreview(employee.photoUrl || '');
    } else {
      setFormData({ noreg: '', name: '', email: '', phone: '', position: '' });
      setPhotoPreview('');
    }
    setPhotoFile(null);
  }, [employee, show]);

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    
    if (employee) {
      // Update: send all current form data
      const data: any = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        position: formData.position,
      };
      if (photoFile) {
        data.photo = photoFile;
      }
      
      onSubmit(data, employee.noreg);
    } else {
      // Create: send all fields including noreg
      const data: any = {
        noreg: formData.noreg,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        position: formData.position,
        photo: photoFile,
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
              <h5 className="modal-title">{employee ? 'Edit Employee' : 'Create New Employee'}</h5>
              <button type="button" className="btn-close" onClick={onClose}></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">No. Registration</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.noreg}
                    onChange={(e) => setFormData({ ...formData, noreg: e.target.value })}
                    disabled={!!employee}
                    maxLength={10}
                    required
                    placeholder="EMP0000001"
                  />
                  <small className="text-muted">Max 10 characters</small>
                </div>

                <div className="mb-3">
                  <label className="form-label">Full Name</label>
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
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-control"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    maxLength={100}
                    required
                  />
                  <small className="text-muted">Max 100 characters</small>
                </div>

                <div className="mb-3">
                  <label className="form-label">Phone</label>
                  <input
                    type="tel"
                    className="form-control"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    maxLength={15}
                    required
                  />
                    <small className="text-muted">Max 15 characters</small>
                </div>

                <div className="mb-3">
                  <label className="form-label">Position</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    maxLength={100}
                    required
                  />
                  <small className="text-muted">Max 100 characters</small>
                </div>

                <div className="mb-3">
                  <label className="form-label">Photo {!employee && <span className="text-danger">*</span>}</label>
                  <input
                    type="file"
                    className="form-control"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    required={!employee}
                  />
                  <small className="text-muted">{employee ? 'Leave empty to keep current photo' : 'Required'}</small>
                  {photoPreview && (
                    <div className="mt-3 text-center">
                      <img
                        src={photoPreview}
                        alt="Preview"
                        className="img-thumbnail"
                        style={{ maxHeight: '200px', objectFit: 'cover' }}
                      />
                    </div>
                  )}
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
                  ) : employee ? (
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
