import Banner from '../../components/Banner/Banner';
import styles from './Admin.module.css';
import { getAuth } from 'firebase/auth';
import { useEffect, useState } from 'react';

const Admin = () => {
      const [admin, setAdmin] = useState(false);
    
      useEffect(() => {
          const user = getAuth().currentUser;
          if (user) {
            if (user.uid === 'woBSDD4xVcW67KfT5Zrlq7fLeP82') {
              setAdmin(true);
            }
          }
        }, []);
    return (
        <div className={styles.container}>
            <Banner></Banner>
            {admin && (
                <div className={styles.admin}>       
                    <h1 className={styles.title}>Administrator</h1>
                    <Banner></Banner>
                </div>
            )}
        </div>
    );
    };
export default Admin;