
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Đảm bảo thông tin bên dưới chính xác với Project của bạn trên Firebase Console
export const firebaseConfig = {
  apiKey: "AIzaSyC_UQduM129jcGhDVyoWuvCbm3HNywVziY",
  authDomain: "gtm-json-generator.firebaseapp.com",
  projectId: "gtm-json-generator",
  storageBucket: "gtm-json-generator.firebasestorage.app",
  messagingSenderId: "728397476534",
  appId: "1:728397476534:web:f92cfbdcf89d58f1f12c17",
  measurementId: "G-3TYK43BJ9G"
};

// Singleton Pattern: Chỉ khởi tạo nếu chưa có App nào chạy
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Export Services
export const auth = getAuth(app as any);
export const firestore = getFirestore(app);
// Removed 'functions' export to support Free Plan
