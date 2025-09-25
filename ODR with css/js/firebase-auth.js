// Firebase Authentication Service
import { 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut, 
    onAuthStateChanged,
    updateProfile 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

import { 
    doc, 
    setDoc, 
    getDoc, 
    collection, 
    addDoc, 
    getDocs, 
    query, 
    where, 
    updateDoc,
    enableNetwork,
    connectFirestoreEmulator
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// Wait for Firebase to be initialized
function waitForFirebase() {
    return new Promise((resolve) => {
        const checkFirebase = () => {
            if (window.firebaseAuth && window.firebaseDB) {
                resolve();
            } else {
                setTimeout(checkFirebase, 100);
            }
        };
        checkFirebase();
    });
}

// Register new user
export async function registerUser(userData) {
    await waitForFirebase();
    
    try {
        // Create user with email and password
        const userCredential = await createUserWithEmailAndPassword(
            window.firebaseAuth, 
            userData.email, 
            userData.password
        );
        
        const user = userCredential.user;
        
        // Update user profile with display name
        await updateProfile(user, {
            displayName: userData.fullName
        });
        
        // Try to save additional user data to Firestore with retry logic
        let firestoreSuccess = false;
        let retryCount = 0;
        const maxRetries = 3;
        
        while (!firestoreSuccess && retryCount < maxRetries) {
            try {
                await setDoc(doc(window.firebaseDB, 'users', user.uid), {
                    fullName: userData.fullName,
                    email: userData.email,
                    phone: userData.phone || '',
                    address: userData.address || '',
                    userType: userData.userType,
                    department: userData.department || null,
                    licenseNumber: userData.licenseNumber || '',
                    createdAt: new Date().toISOString(),
                    isActive: true,
                    lastLogin: new Date().toISOString()
                });
                firestoreSuccess = true;
            } catch (firestoreError) {
                retryCount++;
                console.warn(`Firestore save attempt ${retryCount} failed:`, firestoreError);
                
                if (retryCount < maxRetries) {
                    // Wait before retry
                    await new Promise(resolve => setTimeout(resolve, 1000 * retryCount));
                } else {
                    // If Firestore fails, still allow registration but store locally
                    console.error('Firestore save failed after retries, using localStorage fallback');
                    localStorage.setItem('userData', JSON.stringify({
                        uid: user.uid,
                        email: user.email,
                        fullName: userData.fullName,
                        userType: userData.userType,
                        department: userData.department,
                        phone: userData.phone,
                        address: userData.address,
                        licenseNumber: userData.licenseNumber,
                        createdAt: new Date().toISOString(),
                        isFirebaseUser: true,
                        firestoreFallback: true
                    }));
                    localStorage.setItem('isLoggedIn', 'true');
                }
            }
        }
        
        return {
            success: true,
            user: user,
            message: 'Account created successfully!'
        };
        
    } catch (error) {
        console.error('Registration error:', error);
        
        let errorMessage = 'Registration failed. Please try again.';
        
        switch (error.code) {
            case 'auth/email-already-in-use':
                errorMessage = 'This email is already registered. Please use the login page.';
                break;
            case 'auth/weak-password':
                errorMessage = 'Password is too weak. Please use at least 6 characters.';
                break;
            case 'auth/invalid-email':
                errorMessage = 'Please enter a valid email address.';
                break;
            case 'auth/operation-not-allowed':
                errorMessage = 'Email/password accounts are not enabled. Please contact support.';
                break;
            case 'auth/network-request-failed':
                errorMessage = 'Network error. Please check your internet connection and try again.';
                break;
        }
        
        return {
            success: false,
            error: error,
            message: errorMessage
        };
    }
}

// Login user
export async function loginUser(email, password) {
    await waitForFirebase();
    
    try {
        const userCredential = await signInWithEmailAndPassword(
            window.firebaseAuth, 
            email, 
            password
        );
        
        const user = userCredential.user;
        
        // Get user data from Firestore
        const userDoc = await getDoc(doc(window.firebaseDB, 'users', user.uid));
        
        if (!userDoc.exists()) {
            throw new Error('User profile not found. Please contact support.');
        }
        
        const userData = userDoc.data();
        
        // Update last login time
        await updateDoc(doc(window.firebaseDB, 'users', user.uid), {
            lastLogin: new Date().toISOString()
        });
        
        // Create session data
        const sessionData = {
            uid: user.uid,
            email: user.email,
            fullName: userData.fullName,
            userType: userData.userType,
            department: userData.department,
            phone: userData.phone,
            address: userData.address,
            licenseNumber: userData.licenseNumber,
            loginTime: new Date().toISOString(),
            isFirebaseUser: true
        };
        
        // Store session data
        localStorage.setItem('userData', JSON.stringify(sessionData));
        localStorage.setItem('isLoggedIn', 'true');
        
        return {
            success: true,
            user: user,
            userData: userData,
            sessionData: sessionData,
            message: 'Login successful!'
        };
        
    } catch (error) {
        console.error('Login error:', error);
        
        let errorMessage = 'Login failed. Please check your credentials.';
        
        switch (error.code) {
            case 'auth/user-not-found':
                errorMessage = 'No account found with this email address.';
                break;
            case 'auth/wrong-password':
                errorMessage = 'Incorrect password. Please try again.';
                break;
            case 'auth/invalid-email':
                errorMessage = 'Please enter a valid email address.';
                break;
            case 'auth/user-disabled':
                errorMessage = 'This account has been disabled. Please contact support.';
                break;
            case 'auth/too-many-requests':
                errorMessage = 'Too many failed attempts. Please try again later.';
                break;
        }
        
        return {
            success: false,
            error: error,
            message: errorMessage
        };
    }
}

// Logout user
export async function logoutUser() {
    await waitForFirebase();
    
    try {
        await signOut(window.firebaseAuth);
        
        // Clear local storage
        localStorage.removeItem('userData');
        localStorage.removeItem('isLoggedIn');
        
        return {
            success: true,
            message: 'Logged out successfully!'
        };
        
    } catch (error) {
        console.error('Logout error:', error);
        
        // Still clear local storage even if Firebase logout fails
        localStorage.removeItem('userData');
        localStorage.removeItem('isLoggedIn');
        
        return {
            success: false,
            error: error,
            message: 'Logout failed, but local session cleared.'
        };
    }
}

// Get current user
export function getCurrentUser() {
    return window.firebaseAuth?.currentUser || null;
}

// Check if user is logged in
export function isUserLoggedIn() {
    return !!getCurrentUser() && localStorage.getItem('isLoggedIn') === 'true';
}

// Listen for auth state changes
export function onAuthStateChange(callback) {
    if (window.firebaseAuth) {
        return onAuthStateChanged(window.firebaseAuth, callback);
    }
    return null;
}

// Save case data to Firestore
export async function saveCase(caseData) {
    await waitForFirebase();
    
    try {
        const user = getCurrentUser();
        if (!user) {
            throw new Error('User not authenticated');
        }
        
        const caseWithUser = {
            ...caseData,
            userId: user.uid,
            userEmail: user.email,
            createdAt: new Date().toISOString(),
            lastUpdated: new Date().toISOString(),
            status: caseData.status || 'Pending'
        };
        
        // Try to save to Firestore with retry logic
        let retryCount = 0;
        const maxRetries = 3;
        
        while (retryCount < maxRetries) {
            try {
                const docRef = await addDoc(collection(window.firebaseDB, 'cases'), caseWithUser);
                
                return {
                    success: true,
                    caseId: docRef.id,
                    message: 'Case saved successfully!'
                };
                
            } catch (firestoreError) {
                retryCount++;
                console.warn(`Firestore save attempt ${retryCount} failed:`, firestoreError);
                
                if (retryCount < maxRetries) {
                    // Wait before retry
                    await new Promise(resolve => setTimeout(resolve, 1000 * retryCount));
                } else {
                    // If all retries fail, save to localStorage as fallback
                    console.error('Firestore save failed after retries, using localStorage fallback');
                    
                    const localCaseId = 'local_' + Date.now();
                    const localCase = {
                        ...caseWithUser,
                        id: localCaseId,
                        isLocalOnly: true
                    };
                    
                    const existingCases = JSON.parse(localStorage.getItem('userCases') || '[]');
                    existingCases.push(localCase);
                    localStorage.setItem('userCases', JSON.stringify(existingCases));
                    
                    return {
                        success: true,
                        caseId: localCaseId,
                        message: 'Case saved locally (will sync when connection is restored)',
                        isLocalOnly: true
                    };
                }
            }
        }
        
    } catch (error) {
        console.error('Save case error:', error);
        return {
            success: false,
            error: error,
            message: 'Failed to save case. Please try again.'
        };
    }
}

// Get user cases from Firestore
export async function getUserCases() {
    await waitForFirebase();
    
    try {
        const user = getCurrentUser();
        if (!user) {
            throw new Error('User not authenticated');
        }
        
        const q = query(
            collection(window.firebaseDB, 'cases'), 
            where('userId', '==', user.uid)
        );
        
        const querySnapshot = await getDocs(q);
        const cases = [];
        
        querySnapshot.forEach((doc) => {
            cases.push({
                id: doc.id,
                ...doc.data()
            });
        });
        
        return {
            success: true,
            cases: cases
        };
        
    } catch (error) {
        console.error('Get cases error:', error);
        return {
            success: false,
            error: error,
            cases: []
        };
    }
}

// Update case status
export async function updateCaseStatus(caseId, newStatus) {
    await waitForFirebase();
    
    try {
        await updateDoc(doc(window.firebaseDB, 'cases', caseId), {
            status: newStatus,
            lastUpdated: new Date().toISOString()
        });
        
        return {
            success: true,
            message: 'Case status updated successfully!'
        };
        
    } catch (error) {
        console.error('Update case error:', error);
        return {
            success: false,
            error: error,
            message: 'Failed to update case status.'
        };
    }
}

// Make functions available globally
window.FirebaseAuth = {
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser,
    isUserLoggedIn,
    onAuthStateChange,
    saveCase,
    getUserCases,
    updateCaseStatus
};
