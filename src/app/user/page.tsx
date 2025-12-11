'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faSearch } from '@fortawesome/free-solid-svg-icons';
import { useAppDispatch, useAppSelector } from '@/lib/redux/hooks';
import { fetchUsers, createUser, updateUser, deleteUser, setPage, setKeyword } from '@/lib/redux/slices/userSlice';
import Navbar from '@/components/Navbar';
import UserModal from '@/components/UserModal';
import DeleteModal from '@/components/DeleteModal';
import Toast from '@/components/Toast';
import type { User } from '@/lib/api/types';
import styles from './user.module.css';

export default function UserPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { users, isLoading, currentPage, totalPages, total, keyword } = useAppSelector((state) => state.user);
  const { user: currentUser } = useAppSelector((state) => state.auth);

  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userToDelete, setUserToDelete] = useState<{ id: number; name: string } | null>(null);
  
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' as 'success' | 'danger' });

  useEffect(() => {
    dispatch(fetchUsers({ page: currentPage, limit: 10, keyword }));
  }, [dispatch, currentPage, keyword]);

  const showToast = (message: string, type: 'success' | 'danger') => {
    setToast({ show: true, message, type });
  };

  const handleCreateClick = () => {
    setSelectedUser(null);
    setShowModal(true);
  };

  const handleEditClick = (user: User) => {
    setSelectedUser(user);
    setShowModal(true);
  };

  const handleDeleteClick = (user: User) => {
    setUserToDelete({ id: user.id, name: user.name });
    setShowDeleteModal(true);
  };

  const handleModalSubmit = async (data: any, id?: number) => {
    try {
      let result;
      if (id) {
        result = await dispatch(updateUser({ id, data })).unwrap();
      } else {
        result = await dispatch(createUser(data)).unwrap();
      }
      
      if (result.status) {
        showToast(result.message || `User ${id ? 'updated' : 'created'} successfully!`, 'success');
        setShowModal(false);
        dispatch(fetchUsers({ page: currentPage, limit: 10, keyword }));
      } else {
        showToast(result.message || 'Operation failed', 'danger');
      }
    } catch (error: any) {
      showToast(error || 'An error occurred', 'danger');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!userToDelete) return;
    
    try {
      const result = await dispatch(deleteUser(userToDelete.id)).unwrap();
      if (result.response.status) {
        showToast(result.response.message || 'User deleted successfully!', 'success');
        setShowDeleteModal(false);
        dispatch(fetchUsers({ page: currentPage, limit: 10, keyword }));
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

  const formattedDate = (dateString: string) => {
    const d = new Date(dateString);
    const weekday = new Intl.DateTimeFormat("en-US", { weekday: "long" }).format(d);
    const month = new Intl.DateTimeFormat("en-US", { month: "short" }).format(d);
    const day = d.getDate();
    const year = d.getFullYear();
    const time = d.toLocaleString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true
    });
    return `${weekday}, ${time} ${day} ${month} ${year}`;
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
                placeholder="Search by name or username..."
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
              Create New User
            </button>
          </div>
        </div>

        <div className={styles.card}>
          {isLoading ? (
            <div className={styles.loadingContainer}>
              <div className={styles.spinner}></div>
            </div>
          ) : users.length === 0 ? (
            <div className={styles.emptyState}>
              <p>No users found</p>
            </div>
          ) : (
            <>
              <div className={styles.tableContainer}>
                <table className={styles.customTable}>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Username</th>
                      <th>Role</th>
                      <th>Created At</th>
                      <th>Updated At</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id}>
                        <td>{user.id}</td>
                        <td>{user.name}</td>
                        <td>{user.username}</td>
                        <td>
                          <span className={user.role === 'admin' ? styles.badgeAdmin : styles.badgeUser}>
                            {user.role}
                          </span>
                        </td>
                        <td>{user.created_at ? formattedDate(user.created_at) : '-'}</td>
                        <td>{user.updated_at ? formattedDate(user.updated_at) : '-'}</td>
                        <td>
                          <a
                            href="#"
                            className={`${styles.actionLink} ${styles.editLink}`}
                            onClick={(e) => {
                              e.preventDefault();
                              handleEditClick(user);
                            }}
                          >
                            Edit
                          </a>
                          <a
                            href="#"
                            className={`${styles.actionLink} ${styles.deleteLink}`}
                            onClick={(e) => {
                              e.preventDefault();
                              handleDeleteClick(user);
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
                  <div className={styles.paginationInfo}>
                    Showing {users.length > 0 ? ((currentPage - 1) * 10 + 1) : 0} to {Math.min(currentPage * 10, total)} of {total} entries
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

      <UserModal
        show={showModal}
        user={selectedUser}
        onClose={() => setShowModal(false)}
        onSubmit={handleModalSubmit}
        isLoading={isLoading}
      />

      <DeleteModal
        show={showDeleteModal}
        employeeName={userToDelete?.name || ''}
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
