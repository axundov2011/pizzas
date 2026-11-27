import { getApp, getApps, initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  databaseURL: process.env.REACT_APP_FIREBASE_DATABASE_URL,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID,
};

const requiredConfig = [
  ["REACT_APP_FIREBASE_API_KEY", firebaseConfig.apiKey],
  ["REACT_APP_FIREBASE_DATABASE_URL", firebaseConfig.databaseURL],
  ["REACT_APP_FIREBASE_PROJECT_ID", firebaseConfig.projectId],
  ["REACT_APP_FIREBASE_APP_ID", firebaseConfig.appId],
];

export const getFirebaseDatabase = () => {
  const missingConfig = requiredConfig.filter(
    ([, value]) => !value
  ).map(([key]) => key);

  if (missingConfig.length) {
    throw new Error(
      `Firebase konfiqurasiyası çatışmır: ${missingConfig.join(
        ", "
      )}. .env.local faylını yaradıb Firebase Web App dəyərlərini əlavə edin.`
    );
  }

  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  return getDatabase(app);
};
