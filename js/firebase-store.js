// ============================================================
// firebase-store.js — comments shared across every visitor,
// stored in Firebase Firestore (project "gabo-suecia"). Only
// works on real hosting, never inside a published Claude
// Artifact — its sandbox blocks all outside network calls.
//
// Firestore security rules (Firestore Database → Rules):
//   rules_version = '2';
//   service cloud.firestore {
//     match /databases/{database}/documents {
//       match /comments/{commentId} {
//         allow read: if true;
//         allow create: if request.resource.data.name is string
//           && request.resource.data.name.size() <= 40
//           && request.resource.data.message is string
//           && request.resource.data.message.size() <= 400;
//         allow update, delete: if false;
//       }
//     }
//   }
// ============================================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.17.1/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/12.17.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDbUw155HiHKY4JFt5vua-SvjKLalyAzF4",
  authDomain: "gabo-suecia.firebaseapp.com",
  projectId: "gabo-suecia",
  storageBucket: "gabo-suecia.firebasestorage.app",
  messagingSenderId: "699820787181",
  appId: "1:699820787181:web:b645d40e6f1f7db9ccd3e4",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const commentsRef = collection(db, "comments");

export const firebaseStore = {
  async list() {
    const snapshot = await getDocs(query(commentsRef, orderBy("createdAt", "desc")));
    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        name: data.name,
        message: data.message,
        // serverTimestamp() resolves after a round trip; fall back
        // to "now" for the brief window before it does
        createdAt: data.createdAt ? data.createdAt.toMillis() : Date.now(),
      };
    });
  },
  async add(comment) {
    await addDoc(commentsRef, {
      name: comment.name,
      message: comment.message,
      createdAt: serverTimestamp(),
    });
    return comment;
  },
};
