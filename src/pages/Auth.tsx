import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useUserStore } from "../lib/store";
import { auth, db } from "../firebase";
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  sendEmailVerification,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email || undefined,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId || undefined,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [loginId, setLoginId] = useState(""); // Email or Phone
  const [password, setPassword] = useState("");
  
  // Registration fields
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [firstName, setFirstName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [lastName, setLastName] = useState("");
  const [address, setAddress] = useState("");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const isRegisteringRef = React.useRef(false);
  
  const navigate = useNavigate();
  const location = useLocation();
  const setUser = useUserStore((state) => state.setUser);

  // Check if we need to redirect back to checkout
  const fromCheckout = new URLSearchParams(location.search).get("redirect") === "checkout";

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (isRegisteringRef.current) return;
      if (user) {
        try {
          // Fetch user profile with a small delay/retry to ensure Auth token is propagated to Firestore
          const docRef = doc(db, "users", user.uid);
          let docSnap;
          try {
            docSnap = await getDoc(docRef);
          } catch (initialErr: any) {
            if (initialErr.code === 'permission-denied') {
              console.warn("Initial getDoc failed with permission-denied, retrying in 1s...");
              await new Promise(resolve => setTimeout(resolve, 1000));
              try {
                docSnap = await getDoc(docRef);
              } catch (retryErr) {
                handleFirestoreError(retryErr, OperationType.GET, `users/${user.uid}`);
              }
            } else {
              handleFirestoreError(initialErr, OperationType.GET, `users/${user.uid}`);
            }
          }
          
          if (docSnap && docSnap.exists()) {
            const userData = docSnap.data();
            setUser({
              uid: user.uid,
              email: user.email || "",
              name: `${userData.firstName} ${userData.lastName}`,
              firstName: userData.firstName,
              lastName: userData.lastName,
              phone: userData.phone,
              address: userData.address
            }, userData.role === 'admin');
            
            if (fromCheckout) {
              navigate("/checkout");
            } else {
              navigate("/");
            }
          } else if (docSnap && !docSnap.exists()) {
            // Document doesn't exist (e.g., failed registration save). Create a basic one.
            const names = (user.displayName || "").split(" ");
            const fName = names[0] || "User";
            const lName = names.length > 1 ? names.slice(1).join(" ") : "";

            const newUserData = {
              uid: user.uid,
              email: user.email || "",
              phone: user.phoneNumber || "",
              firstName: fName,
              middleName: "",
              lastName: lName,
              address: "",
              emailVerified: user.emailVerified,
              phoneVerified: false,
              createdAt: new Date().toISOString(),
              role: user.email === "khwrwmbasu68@gmail.com" ? "admin" : "user"
            };
            
            try {
              await setDoc(doc(db, "users", user.uid), newUserData);
              setUser({
                uid: user.uid,
                email: user.email || "",
                name: `${fName} ${lName}`.trim(),
                firstName: fName,
                lastName: lName,
                phone: user.phoneNumber || "",
                address: ""
              }, newUserData.role === 'admin');
              
              if (fromCheckout) {
                navigate("/checkout");
              } else {
                navigate("/");
              }
            } catch (setDocErr) {
              handleFirestoreError(setDocErr, OperationType.WRITE, `users/${user.uid}`);
            }
          }
        } catch (err) {
          console.error("onAuthStateChanged error:", err);
        }
      }
    });
    return () => unsubscribe();
  }, [navigate, setUser, fromCheckout]);

  const handleGoogleSignIn = async () => {
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Force token refresh/fetch to ensure Firestore has the latest auth state
      await user.getIdToken(true);

      // Check if user exists in Firestore
      const docRef = doc(db, "users", user.uid);
      let docSnap;
      try {
        docSnap = await getDoc(docRef);
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `users/${user.uid}`);
      }

      if (docSnap && !docSnap.exists()) {
        // Create a new user profile for Google sign-in
        const names = (user.displayName || "").split(" ");
        const fName = names[0] || "";
        const lName = names.length > 1 ? names.slice(1).join(" ") : "";

        const userData = {
          uid: user.uid,
          email: user.email || "",
          phone: user.phoneNumber || "",
          firstName: fName,
          middleName: "",
          lastName: lName,
          address: "", // Prompt user to fill this later
          emailVerified: user.emailVerified,
          phoneVerified: false,
          createdAt: new Date().toISOString(),
          role: user.email === "khwrwmbasu68@gmail.com" ? "admin" : "user"
        };
        try {
          await setDoc(doc(db, "users", user.uid), userData);
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
        }
      }
      
      // onAuthStateChanged will handle the redirect
    } catch (err: any) {
      console.error("Google Sign-In error:", err);
      setError(err.message || "Google Sign-In failed");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      let loginEmail = loginId;
      
      // If loginId doesn't look like an email, assume it's a phone number and look up the email
      if (!loginId.includes("@")) {
        const phoneLookupRef = doc(db, "phone_lookups", loginId);
        let phoneLookupSnap;
        try {
          phoneLookupSnap = await getDoc(phoneLookupRef);
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, `phone_lookups/${loginId}`);
        }
        if (phoneLookupSnap?.exists()) {
          loginEmail = phoneLookupSnap.data().email;
        } else {
          throw new Error("No account found with this phone number.");
        }
      }

      const userCredential = await signInWithEmailAndPassword(auth, loginEmail, password);
      const user = userCredential.user;
      
      // Force token refresh/fetch to ensure Firestore has the latest auth state
      await user.getIdToken(true);
      
      // Check if user document exists, if not, create a basic one (recovery from failed registration)
      const docRef = doc(db, "users", user.uid);
      let docSnap;
      try {
        docSnap = await getDoc(docRef);
      } catch (getDocErr: any) {
        handleFirestoreError(getDocErr, OperationType.GET, `users/${user.uid}`);
      }

      if (docSnap && !docSnap.exists()) {
        const names = (user.displayName || "").split(" ");
        const fName = names[0] || "User";
        const lName = names.length > 1 ? names.slice(1).join(" ") : "";

        const userData = {
          uid: user.uid,
          email: user.email || loginEmail,
          phone: user.phoneNumber || "",
          firstName: fName,
          middleName: "",
          lastName: lName,
          address: "",
          emailVerified: user.emailVerified,
          phoneVerified: false,
          createdAt: new Date().toISOString(),
          role: (user.email || loginEmail) === "khwrwmbasu68@gmail.com" ? "admin" : "user"
        };
        
        try {
          await setDoc(doc(db, "users", user.uid), userData);
        } catch (setDocErr: any) {
          handleFirestoreError(setDocErr, OperationType.WRITE, `users/${user.uid}`);
        }
      }
      
      if (!userCredential.user.emailVerified) {
        setMessage("Please verify your email address. Check your inbox.");
      }
      
    } catch (err: any) {
      console.error("Login error:", err);
      if (err.code === 'auth/operation-not-allowed') {
        setError("Email/Password authentication is not enabled. Please go to your Firebase Console > Authentication > Sign-in method, and enable 'Email/Password'. Alternatively, use Google Sign-In below.");
      } else if (err.code === 'auth/invalid-credential') {
        setError("Invalid email or password.");
      } else {
        setError(err.message || "Authentication failed");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    isRegisteringRef.current = true;

    try {
      // 1. Create user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2. Send Email Verification
      await sendEmailVerification(user);

      // Force token refresh/fetch to ensure Firestore has the latest auth state
      await user.getIdToken(true);

      // 3. Save user profile to Firestore
      const userData = {
        uid: user.uid,
        email,
        phone,
        firstName,
        middleName,
        lastName,
        address,
        emailVerified: false,
        phoneVerified: false,
        createdAt: new Date().toISOString(),
        role: email === "khwrwmbasu68@gmail.com" ? "admin" : "user" // Default admin from context
      };
      
      try {
        await setDoc(doc(db, "users", user.uid), userData);
      } catch (firestoreErr) {
        handleFirestoreError(firestoreErr, OperationType.WRITE, `users/${user.uid}`);
      }

      // 4. Save phone lookup mapping
      if (phone) {
        try {
          await setDoc(doc(db, "phone_lookups", phone), { email });
        } catch (phoneErr) {
          handleFirestoreError(phoneErr, OperationType.WRITE, `phone_lookups/${phone}`);
        }
      }

      setUser({
        uid: user.uid,
        email,
        name: `${firstName} ${lastName}`.trim(),
        firstName,
        lastName,
        phone,
        address
      }, userData.role === 'admin');

      if (fromCheckout) {
        navigate("/checkout");
      } else {
        navigate("/");
      }
      
    } catch (err: any) {
      console.error("Registration error:", err);
      if (err.code === 'auth/operation-not-allowed') {
        setError("Email/Password authentication is not enabled. Please go to your Firebase Console > Authentication > Sign-in method, and enable 'Email/Password'. Alternatively, use Google Sign-In below.");
      } else if (err.code === 'auth/email-already-in-use') {
        setError("This email is already registered. Please sign in instead.");
        setIsLogin(true);
        setLoginId(email);
      } else {
        setError(err.message || "Registration failed");
      }
    } finally {
      setLoading(false);
      isRegisteringRef.current = false;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-serif font-extrabold text-gray-900">
          {isLogin ? "Sign in to your account" : "Create a new account"}
        </h2>
        {fromCheckout && (
          <p className="mt-2 text-center text-sm text-rose-600 font-medium">
            Please sign in or register to complete your checkout.
          </p>
        )}
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <form className="space-y-6" onSubmit={isLogin ? handleLogin : handleRegister}>
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md text-sm">
                {error}
              </div>
            )}
            {message && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md text-sm">
                {message}
              </div>
            )}

            {isLogin ? (
              <>
                <div>
                  <label htmlFor="loginId" className="block text-sm font-medium text-gray-700">
                    Email address or Phone number
                  </label>
                  <div className="mt-1">
                    <input
                      id="loginId"
                      type="text"
                      required
                      value={loginId}
                      onChange={(e) => setLoginId(e.target.value)}
                      className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-rose-500 focus:border-rose-500 sm:text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="password-login" className="block text-sm font-medium text-gray-700">
                    Password
                  </label>
                  <div className="mt-1">
                    <input
                      id="password-login"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-rose-500 focus:border-rose-500 sm:text-sm"
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">First Name</label>
                    <input type="text" required value={firstName} onChange={e => setFirstName(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-rose-500 focus:border-rose-500 sm:text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Last Name</label>
                    <input type="text" required value={lastName} onChange={e => setLastName(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-rose-500 focus:border-rose-500 sm:text-sm" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Middle Name (Optional)</label>
                  <input type="text" value={middleName} onChange={e => setMiddleName(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-rose-500 focus:border-rose-500 sm:text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Email address</label>
                  <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-rose-500 focus:border-rose-500 sm:text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Phone Number</label>
                  <input type="tel" required value={phone} onChange={e => setPhone(e.target.value)} placeholder="+1234567890" className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-rose-500 focus:border-rose-500 sm:text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Present Address</label>
                  <textarea required value={address} onChange={e => setAddress(e.target.value)} rows={3} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-rose-500 focus:border-rose-500 sm:text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Password</label>
                  <input type="password" required value={password} onChange={e => setPassword(e.target.value)} minLength={6} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-rose-500 focus:border-rose-500 sm:text-sm" />
                </div>
              </>
            )}

            <div>
              <button
                type="submit"
                disabled={loading}
                className={`w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500 ${loading ? 'opacity-75 cursor-not-allowed' : ''}`}
              >
                {loading ? "Please wait..." : (isLogin ? "Sign in" : "Register")}
              </button>
            </div>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Or continue with</span>
              </div>
            </div>

            <div className="mt-6">
              <button
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500"
              >
                <svg className="h-5 w-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12.545,10.239v3.821h5.445c-0.712,2.315-2.647,3.972-5.445,3.972c-3.332,0-6.033-2.701-6.033-6.032s2.701-6.032,6.033-6.032c1.498,0,2.866,0.549,3.921,1.453l2.814-2.814C17.503,2.988,15.139,2,12.545,2C7.021,2,2.543,6.477,2.543,12s4.478,10,10.002,10c8.396,0,10.249-7.85,9.426-11.748L12.545,10.239z" />
                </svg>
                Google
              </button>
            </div>

            <div className="mt-6 text-center">
              <button
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError("");
                  setMessage("");
                }}
                className="text-sm font-medium text-rose-600 hover:text-rose-500"
              >
                {isLogin ? "Don't have an account? Register" : "Already have an account? Sign in"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
