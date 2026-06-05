// ChronoX AI - Firebase Configuration & Authentication
// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc, updateDoc, collection, query, orderBy, limit, onSnapshot } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// YOUR FIREBASE CONFIG (Placeholder - Replace with your own in production)
const firebaseConfig = {
  apiKey: "AIzaSyB-CHRONOX-AI-DEMO-KEY",
  authDomain: "chronox-ai.firebaseapp.com",
  projectId: "chronox-ai",
  storageBucket: "chronox-ai.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

// AUTH FUNCTIONS
export const login = (email, pass) => signInWithEmailAndPassword(auth, email, pass);
export const signup = (email, pass) => createUserWithEmailAndPassword(auth, email, pass);
export const loginWithGoogle = () => signInWithPopup(auth, googleProvider);
export const logout = () => signOut(auth);

// FIRESTORE FUNCTIONS
export const saveSession = async (userId, sessionData) => {
    const userRef = doc(db, "users", userId);
    const sessionRef = doc(collection(userRef, "sessions"));
    await setDoc(sessionRef, {
        ...sessionData,
        timestamp: new Date()
    });
    
    // Update global stats
    const statsDoc = await getDoc(userRef);
    if(statsDoc.exists()) {
        const currentData = statsDoc.data();
        await updateDoc(userRef, {
            totalFocusTime: (currentData.totalFocusTime || 0) + sessionData.duration,
            totalSessions: (currentData.totalSessions || 0) + 1,
            lastActive: new Date()
        });
    } else {
        await setDoc(userRef, {
            totalFocusTime: sessionData.duration,
            totalSessions: 1,
            lastActive: new Date(),
            displayName: auth.currentUser.displayName || "Chronox User",
            photoURL: auth.currentUser.photoURL || ""
        });
    }
};

export const getLeaderboard = (callback) => {
    const q = query(collection(db, "users"), orderBy("totalFocusTime", "desc"), limit(10));
    return onSnapshot(q, (snapshot) => {
        const leaders = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(leaders);
    });
};

// INITIALIZE UI BASED ON AUTH
onAuthStateChanged(auth, (user) => {
    const loginBtn = document.getElementById('loginBtn');
    const userInfo = document.querySelector('.user-info');
    
    if (user) {
        if(loginBtn) loginBtn.style.display = 'none';
        if(userInfo) {
            userInfo.style.display = 'flex';
            document.getElementById('userName').textContent = user.displayName || user.email.split('@')[0];
            document.getElementById('userImg').src = user.photoURL || `https://ui-avatars.com/api/?name=${user.email}&background=random`;
        }
        console.log("User Logged In:", user.email);
    } else {
        if(loginBtn) loginBtn.style.display = 'block';
        if(userInfo) userInfo.style.display = 'none';
        console.log("No User Active");
    }
});
