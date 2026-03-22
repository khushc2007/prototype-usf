import { NavLink } from "react-router-dom";
import styles from "./Nav.module.css";

export default function Nav() {
  return (
    <nav className={styles.nav}>
      <div className={styles.brand}>
        <span className={styles.brandMark}>◈</span>
        <span className={styles.brandName}>WATER<span>IQ</span></span>
      </div>
      <div className={styles.links}>
        <NavLink to="/" end className={({ isActive }) => isActive ? `${styles.link} ${styles.active}` : styles.link}>
          Readings
        </NavLink>
        <NavLink to="/pumps" className={({ isActive }) => isActive ? `${styles.link} ${styles.active}` : styles.link}>
          Pumps
        </NavLink>
      </div>
    </nav>
  );
}
