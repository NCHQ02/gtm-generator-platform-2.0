
const functions = require("firebase-functions");
const admin = require("firebase-admin");

// Khởi tạo Admin SDK để có quyền tối cao
admin.initializeApp();

/**
 * Hàm xóa User (Callable Function)
 * Được gọi từ React App: httpsCallable(functions, 'deleteUser')
 */
exports.deleteUser = functions.https.onCall(async (data, context) => {
  // 1. Kiểm tra người gọi đã đăng nhập chưa
  if (!context.auth) {
    throw new functions.https.HttpsError(
      "unauthenticated",
      "Bạn phải đăng nhập để thực hiện hành động này."
    );
  }

  // 2. Kiểm tra quyền Admin (BẢO MẬT QUAN TRỌNG)
  // Đọc role của người gọi từ Firestore
  const callerUid = context.auth.uid;
  const callerSnap = await admin.firestore().collection("users").doc(callerUid).get();

  if (!callerSnap.exists || callerSnap.data().role !== "admin") {
    throw new functions.https.HttpsError(
      "permission-denied",
      "Bạn không có quyền Admin để xóa tài khoản."
    );
  }

  // 3. Thực hiện xóa trong Authentication
  const targetUid = data.uid;
  if (!targetUid) {
    throw new functions.https.HttpsError("invalid-argument", "Thiếu UID cần xóa.");
  }

  try {
    // Lệnh này sẽ xóa user khỏi danh sách Authentication (Email/Pass)
    await admin.auth().deleteUser(targetUid);
    
    // (Tùy chọn) Xóa luôn trong Firestore nếu Client chưa xóa
    // await admin.firestore().collection("users").doc(targetUid).delete();

    return { success: true, message: `Đã xóa user ${targetUid} khỏi Auth.` };
  } catch (error) {
    console.error("Lỗi xóa user:", error);
    throw new functions.https.HttpsError("internal", "Không thể xóa user khỏi hệ thống.");
  }
});
