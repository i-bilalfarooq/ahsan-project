
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, writeBatch } from 'firebase/firestore';
import { firebaseConfig } from '@/firebase/config'; // Using the existing config
import { allAlerts } from '@/lib/data'; // Importing mock data

async function seedDatabase() {
  // Initialize Firebase
  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);

  const alertsCollection = collection(db, 'alerts');
  const batch = writeBatch(db);

  console.log('Seeding alerts...');

  allAlerts.forEach((alert) => {
    // We can use the index as a simple ID for this seeding script
    const docRef = collection(alertsCollection);
    batch.set(docRef.doc(), alert);
  });

  try {
    await batch.commit();
    console.log('Successfully seeded alerts!');
  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    // Firebase doesn't have a simple 'disconnect' for the client SDK,
    // and since this is a short-lived script, we can just exit.
    process.exit(0);
  }
}

seedDatabase();

    