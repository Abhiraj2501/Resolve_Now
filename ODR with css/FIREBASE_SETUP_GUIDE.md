# Firebase Setup Guide for ResolveNOW

## 🔥 Firebase Configuration Issues & Solutions

The Firestore 400 errors you're seeing are likely due to missing Firestore security rules or database not being properly initialized. Here's how to fix it:

## Step 1: Set up Firestore Security Rules

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `resolveai-a9866`
3. Navigate to **Firestore Database** → **Rules**
4. Replace the existing rules with the content from `firestore.rules` file in this project
5. Click **Publish**

## Step 2: Initialize Firestore Database

1. In Firebase Console, go to **Firestore Database**
2. If you see "Get started", click it
3. Choose **Start in test mode** (for development)
4. Select a location (choose closest to your users)
5. Click **Done**

## Step 3: Enable Authentication

1. Go to **Authentication** → **Sign-in method**
2. Enable **Email/Password** provider
3. Save the changes

## Step 4: Verify Project Configuration

Make sure your Firebase project has these services enabled:
- ✅ Authentication (Email/Password)
- ✅ Firestore Database
- ✅ Analytics (optional)

## Step 5: Test the Integration

1. Try registering a new user
2. Check Firebase Console → Authentication to see if user was created
3. Check Firestore Database → Data to see if user document was created

## Common Issues & Solutions

### 400 Bad Request Errors
- **Cause**: Missing Firestore security rules or database not initialized
- **Solution**: Follow steps 1-2 above

### Permission Denied Errors
- **Cause**: Restrictive security rules
- **Solution**: Use the provided `firestore.rules` file

### Network Errors
- **Cause**: Firestore not enabled or wrong project ID
- **Solution**: Verify project ID in Firebase config matches your actual project

## Firestore Collections Structure

The app will create these collections:
```
/users/{userId}
  - fullName: string
  - email: string
  - userType: string
  - department: string (optional)
  - createdAt: timestamp

/cases/{caseId}
  - title: string
  - disputeType: string
  - status: string
  - userId: string
  - createdAt: timestamp
```

## Security Rules Explanation

The provided rules allow:
- Users to read/write their own user document
- Users to read/write cases they created
- Authenticated users to create new cases
- Development-friendly fallback for all authenticated operations

## Production Considerations

For production, consider:
1. More restrictive security rules
2. Enable App Check for additional security
3. Set up proper indexes for queries
4. Configure backup and restore
5. Monitor usage and costs

## Troubleshooting

If you still get errors:
1. Check browser console for detailed error messages
2. Verify Firebase project is active (not deleted/suspended)
3. Check if you have proper billing setup (if using paid features)
4. Try creating a test document directly in Firebase Console

## Fallback System

The app includes a fallback system:
- If Firestore fails, data is saved to localStorage
- Users can still use the app offline
- Data will sync when connection is restored

This ensures the app works even if there are Firebase connectivity issues.
