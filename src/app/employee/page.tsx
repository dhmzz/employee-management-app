'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faSearch } from '@fortawesome/free-solid-svg-icons';
import { useAppDispatch, useAppSelector } from '@/lib/redux/hooks';
import { fetchEmployees, createEmployee, updateEmployee, deleteEmployee, setPage, setKeyword } from '@/lib/redux/slices/employeeSlice';
import Navbar from '@/components/Navbar';
import EmployeeModal from '@/components/EmployeeModal';
import DeleteModal from '@/components/DeleteModal';
import Toast from '@/components/Toast';
import type { Employee } from '@/lib/api/types';
import styles from './employee.module.css';

export default function EmployeePage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { employees, isLoading, currentPage, totalPages, total, keyword } = useAppSelector((state) => state.employee);

  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [employeeToDelete, setEmployeeToDelete] = useState<{ noreg: string; name: string } | null>(null);
  
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' as 'success' | 'danger' });

  useEffect(() => {
    dispatch(fetchEmployees({ page: currentPage, limit: 10, keyword }));
  }, [dispatch, currentPage, keyword]);

  const showToast = (message: string, type: 'success' | 'danger') => {
    setToast({ show: true, message, type });
  };

  const handleCreateClick = () => {
    setSelectedEmployee(null);
    setShowModal(true);
  };

  const handleEditClick = (employee: Employee) => {
    setSelectedEmployee(employee);
    setShowModal(true);
  };

  const handleDeleteClick = (employee: Employee) => {
    setEmployeeToDelete({ noreg: employee.noreg, name: employee.name });
    setShowDeleteModal(true);
  };

  const handleModalSubmit = async (data: any, noreg?: string) => {
    try {
      let result;
      if (noreg) {
        result = await dispatch(updateEmployee({ noreg, data })).unwrap();
      } else {
        result = await dispatch(createEmployee(data)).unwrap();
      }
      
      if (result.status) {
        showToast(result.message || `Employee ${noreg ? 'updated' : 'created'} successfully!`, 'success');
        setShowModal(false);
        dispatch(fetchEmployees({ page: currentPage, limit: 10, keyword }));
      } else {
        showToast(result.message || 'Operation failed', 'danger');
      }
    } catch (error: any) {
      showToast(error || 'An error occurred', 'danger');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!employeeToDelete) return;
    
    try {
      const result = await dispatch(deleteEmployee(employeeToDelete.noreg)).unwrap();
      if (result.response.status) {
        showToast(result.response.message || 'Employee deleted successfully!', 'success');
        setShowDeleteModal(false);
        dispatch(fetchEmployees({ page: currentPage, limit: 10, keyword }));
      } else {
        showToast(result.response.message || 'Delete failed', 'danger');
      }
    } catch (error: any) {
      showToast(error || 'An error occurred', 'danger');
    }
  };

  const handlePageChange = (page: number) => {
    dispatch(setPage(page));
  };

  const handleSearch = () => {
    dispatch(setKeyword(searchTerm));
  };

  const handleClear = () => {
    setSearchTerm('');
    dispatch(setKeyword(''));
  };

  const filteredEmployees = employees;

  const formattedDate = (dateString: string) => {
    const d = new Date(dateString);

    // Hari (full English)
    const weekday = new Intl.DateTimeFormat("en-US", { weekday: "long" }).format(d);

    // Bulan 3 huruf (short English)
    const month = new Intl.DateTimeFormat("en-US", { month: "short" }).format(d);

    const day = d.getDate();
    const year = d.getFullYear();

    // Format jam AM/PM
    const time = d.toLocaleString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true
    });

    const result = `${weekday}, ${time} ${day} ${month} ${year}`;
    return result;
  }

  return (
    <div className={styles.pageContainer} suppressHydrationWarning>
      <Navbar />

      <div className="container-fluid px-4 py-4">
        <div className={styles.card}>
          <div className="row align-items-center">
            <div className="col-md-4">
              <input
                type="text"
                className={styles.searchInput}
                placeholder="Search by name, ID, or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                suppressHydrationWarning
              />
            </div>
            <div className="col-md-2">
              <button className={styles.searchBtn} onClick={handleSearch} suppressHydrationWarning>
                <FontAwesomeIcon icon={faSearch} className="me-2" />
                Search
              </button>
            </div>
            <div className="col-md-2">
              <button className={styles.clearBtn} onClick={handleClear} suppressHydrationWarning>
                Clear
              </button>
            </div>
          </div>
        </div>

        <div className={styles.card}>
          <div className="d-flex justify-content-end">
            <button className={styles.primaryBtn} onClick={handleCreateClick} suppressHydrationWarning>
              <FontAwesomeIcon icon={faPlus} className="me-2" />
              Create New Employee
            </button>
          </div>
        </div>

        <div className={styles.card}>
          {isLoading ? (
            <div className={styles.loadingContainer}>
              <div className={styles.spinner}></div>
            </div>
          ) : filteredEmployees.length === 0 ? (
            <div className={styles.emptyState}>
              <p>No employees found</p>
            </div>
          ) : (
            <>
              <div className={styles.tableContainer}>
                <table className={styles.customTable}>
                  <thead>
                    <tr>
                      <th></th>
                      <th>No Registration</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Position</th>
                      <th>Created By</th>
                      <th>Created At</th> 
                      <th>Updated At</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEmployees.map((employee) => (
                      <tr key={employee.noreg}>
                        <td>
                          <img
                            src={`${employee.photoUrl}`}
                            alt={employee.name}
                            className={styles.employeePhoto}
                          />
                        </td>
                        <td>{employee.noreg}</td>
                        <td>{employee.name}</td>
                        <td>{employee.email}</td>
                        <td>{employee.phone}</td>
                        <td>{employee.position}</td>
                        <td>{employee.created_by_name}</td>
                        <td>{formattedDate(employee.created_at) ?? ''}</td>
                        <td>{ employee.updated_at  ? formattedDate(employee.updated_at) ?? '' : '-'}</td>
                        <td>
                          <a
                            href="#"
                            className={`${styles.actionLink} ${styles.editLink}`}
                            onClick={(e) => {
                              e.preventDefault();
                              handleEditClick(employee);
                            }}
                          >
                            Edit
                          </a>
                          <a
                            href="#"
                            className={`${styles.actionLink} ${styles.deleteLink}`}
                            onClick={(e) => {
                              e.preventDefault();
                              handleDeleteClick(employee);
                            }}
                          >
                            Delete
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className={styles.paginationContainer}>
                  <div className={`${styles.paginationInfo} mt-4 mb-2`}>
                    Showing {employees.length > 0 ? ((currentPage - 1) * 10 + 1) : 0} to {Math.min(currentPage * 10, total)} of {total} entries
                  </div>
                  <nav>
                    <ul className={styles.pagination}>
                      <li className={currentPage === 1 ? styles.disabled : ''}>
                        <button 
                          className={styles.pageLink} 
                          onClick={() => handlePageChange(currentPage - 1)}
                          disabled={currentPage === 1}
                        >
                          Previous
                        </button>
                      </li>
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                        <li key={page}>
                          <button 
                            className={`${styles.pageLink} ${currentPage === page ? styles.pageActive : ''}`}
                            onClick={() => handlePageChange(page)}
                          >
                            {page}
                          </button>
                        </li>
                      ))}
                      <li className={currentPage === totalPages ? styles.disabled : ''}>
                        <button 
                          className={styles.pageLink} 
                          onClick={() => handlePageChange(currentPage + 1)}
                          disabled={currentPage === totalPages}
                        >
                          Next
                        </button>
                      </li>
                    </ul>
                  </nav>
                </div>
              </>
            )}
          </div>
        </div>

      <EmployeeModal
        show={showModal}
        employee={selectedEmployee}
        onClose={() => setShowModal(false)}
        onSubmit={handleModalSubmit}
        isLoading={isLoading}
      />

      <DeleteModal
        show={showDeleteModal}
        employeeName={employeeToDelete?.name || ''}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteConfirm}
        isLoading={isLoading}
      />

      <Toast
        show={toast.show}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ ...toast, show: false })}
      />
    </div>
  );
}
