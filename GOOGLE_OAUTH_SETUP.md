# Google OAuth Setup Guide

## 🚀 **Google OAuth Configuration**

Your music app now has Google Sign-In functionality! Here's how to set it up:

### **1. Create Google OAuth Credentials**

1. **Go to Google Cloud Console:**
   - Visit: https://console.cloud.google.com/
   - Sign in with your Google account

2. **Create a New Project (or select existing):**
   - Click on the project dropdown at the top
   - Click "New Project" or select an existing one

3. **Enable Google+ API:**
   - Go to "APIs & Services" > "Library"
   - Search for "Google+ API" and enable it
   - Also enable "Google Identity" API

4. **Create OAuth 2.0 Credentials:**
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "OAuth 2.0 Client IDs"
   - Choose "Web application"

5. **Configure OAuth Consent Screen:**
   - App name: "MusicFlow"
   - User support email: Your email
   - Developer contact information: Your email
   - Add scopes: `email`, `profile`

6. **Configure Authorized Origins:**
   - Add: `http://localhost:3000`
   - Add: `http://127.0.0.1:3000`

7. **Configure Authorized Redirect URIs:**
   - Add: `http://localhost:3000/auth/google/callback`
   - Add: `http://127.0.0.1:3000/auth/google/callback`

8. **Get Your Credentials:**
   - Copy the **Client ID** and **Client Secret**

### **2. Configure Environment Variables**

Create a `.env.local` file in your `frontend` directory:

```env
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id-here
```

Create a `.env` file in your root directory (backend):

```env
GOOGLE_OAUTH_CLIENT_ID=your-google-client-id-here
GOOGLE_OAUTH_CLIENT_SECRET=your-google-client-secret-here
```

### **3. Update Backend Configuration**

Update the `music/oauth_views.py` file:

```python
# Replace these lines with your actual credentials
client_id = 'your-google-client-id-here'  # Line ~200
client_secret = 'your-google-client-secret-here'  # Line ~201
```

### **4. Run Migrations**

```bash
python manage.py migrate
```

### **5. Test the Integration**

1. **Start your backend:**
   ```bash
   python manage.py runserver
   ```

2. **Start your frontend:**
   ```bash
   cd frontend
   npm run dev
   ```

3. **Test Google Sign-In:**
   - Go to `http://localhost:3000/login`
   - Click "Continue with Google"
   - Complete the OAuth flow

### **6. Features Included**

✅ **Google Sign-In Button** on login and signup pages  
✅ **Automatic user creation** for new Google users  
✅ **Profile picture import** from Google  
✅ **JWT token generation** for authentication  
✅ **User data synchronization** with your existing user model  
✅ **Artist account support** for Google users  
✅ **Responsive design** with loading states  
✅ **Error handling** and user feedback  

### **7. Security Features**

✅ **CSRF protection** on OAuth endpoints  
✅ **Token validation** and verification  
✅ **Secure token storage** in localStorage/sessionStorage  
✅ **Automatic logout** on token expiration  
✅ **User session management**  

### **8. Troubleshooting**

**Common Issues:**

1. **"Invalid Client ID" error:**
   - Check your Google Client ID is correct
   - Ensure the domain is authorized in Google Console

2. **"Redirect URI mismatch" error:**
   - Add all redirect URIs to Google Console
   - Check for typos in the URIs

3. **"CORS error" in browser:**
   - Ensure your backend CORS settings include frontend domain
   - Check that both servers are running

4. **"User not found" after Google login:**
   - Check the OAuth callback is working
   - Verify user creation logic in `oauth_views.py`

### **9. Production Deployment**

For production, update the following:

1. **Google Console:**
   - Add your production domain to authorized origins
   - Add production redirect URIs

2. **Environment Variables:**
   - Use production Google Client ID/Secret
   - Set up proper environment variable management

3. **CORS Settings:**
   - Update `CORS_ALLOWED_ORIGINS` in `settings.py`
   - Add your production frontend URL

### **10. Next Steps**

Once Google OAuth is working:

1. **Test user flows** - login, signup, profile updates
2. **Test artist verification** for Google users
3. **Add more OAuth providers** (Facebook, Apple, etc.)
4. **Implement account linking** for existing users
5. **Add OAuth account management** in user settings

---

**🎉 Congratulations!** Your music app now supports Google Sign-In! Users can now sign up and log in with their Google accounts seamlessly. 