// ============================================================
// firebase-comments.example.js
//
// A ready-to-activate replacement for the localStorage store in
// comments.js, so comments are shared across every visitor once
// this page is on real hosting. Not loaded by index.html by
// default — this only works on an actual server/domain, never
// inside a published Claude Artifact (its sandbox blocks all
// outside network calls, which Firebase needs).
//
// To activate:
//   1. Create a free project at https://console.firebase.google.com
//      (no credit card needed) and enable "Firestore Database"
//      in test mode (or with the security rules shown below).
//   2. In Project settings > General > Your apps, add a "Web app"
//      and copy the firebaseConfig object it gives you into the
//      FIREBASE_CONFIG constant below.
//   3. In index.html:
//        - remove the <script src="js/comments.js"> tag
//        - add, in this order, right before </body>:
//            <script type="module" src="js/firebase-comments.example.js"></script>
//          (rename the file to comments.js, or update the path)
//        - keep the <script type="module"> attribute: Firebase's
//          SDK is distributed as ES modules.
//   4. Suggested Firestore security rules (anyone can read and
//      add a comment, nobody can edit or delete one):
//        rules_version = '2';
//        service cloud.firestore {
//          match /databases/{database}/documents {
//            match /comments/{commentId} {
//              allow read: if true;
//              allow create: if request.resource.data.name is string
//                && request.resource.data.name.size() <= 40
//                && request.resource.data.message is string
//                && request.resource.data.message.size() <= 400;
//              allow update, delete: if false;
//            }
//          }
//        }
// ============================================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// EDIT ME: paste the config object from your Firebase project.
const FIREBASE_CONFIG = {
  apiKey: "PASTE_ME",
  authDomain: "PASTE_ME.firebaseapp.com",
  projectId: "PASTE_ME",
  storageBucket: "PASTE_ME.appspot.com",
  messagingSenderId: "PASTE_ME",
  appId: "PASTE_ME",
};

const app = initializeApp(FIREBASE_CONFIG);
const db = getFirestore(app);
const commentsRef = collection(db, "comments");

// Same list()/add() shape as localStorageStore in comments.js,
// so it's a drop-in replacement for the `store` constant there.
export const firebaseStore = {
  async list() {
    const snapshot = await getDocs(query(commentsRef, orderBy("createdAt", "desc")));
    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        name: data.name,
        message: data.message,
        // Firestore's serverTimestamp() resolves after a round trip;
        // fall back to "now" for the brief window before it does.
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
