'use client';

import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faRightFromBracket } from '@fortawesome/free-solid-svg-icons';
import { useAppDispatch } from '@/lib/redux/hooks';
import { logout } from '@/lib/redux/slices/authSlice';
import styles from './Navbar.module.css';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();

  const handleLogout = () => {
    dispatch(logout());
    router.push('/login');
  };

  return (
    <nav className={styles.navbar}>
      <div className={styles.navbarContainer}>
        <div className={styles.navbarBrand}>Employee Management</div>
        
        <div className={styles.navbarMenu}>
          <Link 
            href="/employee" 
            className={`${styles.navbarLink} ${pathname === '/employee' ? styles.navbarLinkActive : ''}`}
          >
            Employees
          </Link>
          <Link 
            href="/user" 
            className={`${styles.navbarLink} ${pathname === '/user' ? styles.navbarLinkActive : ''}`}
          >
            Users
          </Link>
        </div>

        <button className={styles.logoutBtn} onClick={handleLogout} suppressHydrationWarning>
          <FontAwesomeIcon icon={faRightFromBracket} className={styles.logoutIcon} />
          Logout
        </button>
      </div>
    </nav>
  );
}
