from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.contrib.auth import authenticate, login
from django.contrib.auth.models import User
from django.contrib.sites.shortcuts import get_current_site
from allauth.socialaccount.models import SocialAccount
from allauth.socialaccount.providers.google.views import GoogleOAuth2Adapter
from allauth.socialaccount.providers.oauth2.client import OAuth2Client
from allauth.socialaccount.providers.oauth2.views import OAuth2LoginView, OAuth2CallbackView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
import json
import requests
from .models import User as CustomUser
from .serializers import UserSerializer

class GoogleOAuth2AdapterCustom(GoogleOAuth2Adapter):
    provider_id = 'google'

@csrf_exempt
@require_http_methods(["POST"])
def google_oauth_callback(request):
    """
    Handle Google OAuth callback and return JWT tokens
    """
    try:
        print("[DEBUG] Google OAuth callback received")
        data = json.loads(request.body)
        print("[DEBUG] Request data:", data)
        access_token = data.get('access_token')
        user_info = data.get('user_info')
        
        if not access_token:
            print("[DEBUG] No access token provided")
            return JsonResponse({
                'error': 'Access token is required'
            }, status=400)
        
        # Use user_info if provided, otherwise get from Google
        if user_info:
            print("[DEBUG] Using provided user info:", user_info)
            google_user_info = user_info
        else:
            print("[DEBUG] Getting user info from Google...")
            google_user_info = get_google_user_info(access_token)
            print("[DEBUG] Google user info:", google_user_info)
        
        if not google_user_info:
            print("[DEBUG] Failed to get user info from Google")
            return JsonResponse({
                'error': 'Failed to get user info from Google'
            }, status=400)
        
        # Extract user data
        google_id = google_user_info.get('id')
        email = google_user_info.get('email')
        first_name = google_user_info.get('given_name', '')
        last_name = google_user_info.get('family_name', '')
        profile_picture_url = google_user_info.get('picture', '')
        
        # Check if user exists
        try:
            # First try to find by social account
            social_account = SocialAccount.objects.get(provider='google', uid=google_id)
            user = social_account.user
            print(f"[DEBUG] Found existing user by social account: {user.email}")
        except SocialAccount.DoesNotExist:
            # Check if user exists by email
            try:
                user = CustomUser.objects.get(email=email)
                print(f"[DEBUG] Found existing user by email: {user.email}")
                # Create social account for existing user
                SocialAccount.objects.create(
                    user=user,
                    provider='google',
                    uid=google_id,
                    extra_data=google_user_info
                )
            except CustomUser.DoesNotExist:
                # Create new user
                username = email.split('@')[0]  # Use email prefix as username
                # Ensure username is unique
                base_username = username
                counter = 1
                while CustomUser.objects.filter(username=username).exists():
                    username = f"{base_username}{counter}"
                    counter += 1
                
                # Create user without profile picture first
                user = CustomUser.objects.create_user(
                    username=username,
                    email=email,
                    first_name=first_name,
                    last_name=last_name,
                    password=None  # No password for OAuth users
                )
                
                # Download and save profile picture if URL is provided
                if profile_picture_url:
                    try:
                        import requests
                        from django.core.files.base import ContentFile
                        from urllib.parse import urlparse
                        
                        response = requests.get(profile_picture_url)
                        if response.status_code == 200:
                            # Get file extension from URL
                            parsed_url = urlparse(profile_picture_url)
                            path = parsed_url.path
                            ext = path.split('.')[-1] if '.' in path else 'jpg'
                            
                            # Create filename
                            filename = f"google_profile_{user.id}.{ext}"
                            
                            # Save the image
                            user.profile_picture.save(filename, ContentFile(response.content), save=True)
                    except Exception as e:
                        print(f"[DEBUG] Failed to download profile picture: {e}")
                        # Continue without profile picture
                
                # Create social account
                SocialAccount.objects.create(
                    user=user,
                    provider='google',
                    uid=google_id,
                    extra_data=google_user_info
                )
        
        # Update profile picture for existing users if they don't have one or if it's different
        print(f"[DEBUG] Current profile picture: {user.profile_picture}")
        print(f"[DEBUG] Profile picture URL from Google: {profile_picture_url}")
        
        # Always update profile picture for Google OAuth users to ensure it's local
        if profile_picture_url:
            try:
                import requests
                from django.core.files.base import ContentFile
                from urllib.parse import urlparse
                
                print(f"[DEBUG] Updating profile picture for user: {user.email}")
                response = requests.get(profile_picture_url)
                if response.status_code == 200:
                    # Get file extension from URL
                    parsed_url = urlparse(profile_picture_url)
                    path = parsed_url.path
                    ext = path.split('.')[-1] if '.' in path else 'jpg'
                    
                    # Create filename
                    filename = f"google_profile_{user.id}.{ext}"
                    
                    # Save the image
                    user.profile_picture.save(filename, ContentFile(response.content), save=True)
                    print(f"[DEBUG] Profile picture updated successfully")
            except Exception as e:
                print(f"[DEBUG] Failed to update profile picture: {e}")
        
        # Generate JWT tokens
        refresh = RefreshToken.for_user(user)
        access_token = refresh.access_token
        
        # Return user data and tokens
        user_data = {
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'profile_picture': user.profile_picture.url if user.profile_picture else None,
            'is_artist': user.is_artist,
            'is_staff': user.is_staff,
            'is_superuser': user.is_superuser,
        }
        
        return JsonResponse({
            'access': str(access_token),
            'refresh': str(refresh),
            'user': user_data,
            'message': 'Login successful'
        })
        
    except Exception as e:
        print(f"[DEBUG] OAuth callback error: {str(e)}")
        import traceback
        print(f"[DEBUG] Full traceback: {traceback.format_exc()}")
        return JsonResponse({
            'error': f'Authentication failed: {str(e)}'
        }, status=500)

def get_google_user_info(access_token):
    """
    Get user information from Google using access token
    """
    try:
        response = requests.get(
            'https://www.googleapis.com/oauth2/v2/userinfo',
            headers={'Authorization': f'Bearer {access_token}'}
        )
        
        if response.status_code == 200:
            return response.json()
        else:
            return None
    except Exception:
        return None

@api_view(['GET'])
@permission_classes([AllowAny])
def google_oauth_url(request):
    """
    Get Google OAuth URL for frontend
    """
    # Load from environment variables
    import os
    client_id = os.getenv('GOOGLE_OAUTH_CLIENT_ID', '')  # Set GOOGLE_OAUTH_CLIENT_ID in .env
    redirect_uri = os.getenv('GOOGLE_OAUTH_REDIRECT_URI', 'http://localhost:3000/auth/google/callback')
    scope = 'email profile'
    
    auth_url = f'https://accounts.google.com/o/oauth2/v2/auth?client_id={client_id}&redirect_uri={redirect_uri}&scope={scope}&response_type=code&access_type=offline'
    
    return Response({
        'auth_url': auth_url
    })

@api_view(['POST'])
@permission_classes([AllowAny])
def google_oauth_exchange_code(request):
    """
    Exchange authorization code for access token
    """
    try:
        code = request.data.get('code')
        
        if not code:
            return Response({
                'error': 'Authorization code is required'
            }, status=400)
        
        # Exchange code for tokens
        token_data = exchange_code_for_tokens(code)
        
        if not token_data:
            return Response({
                'error': 'Failed to exchange code for tokens'
            }, status=400)
        
        access_token = token_data.get('access_token')
        
        # Get user info and create/login user
        google_user_info = get_google_user_info(access_token)
        
        if not google_user_info:
            return Response({
                'error': 'Failed to get user info from Google'
            }, status=400)
        
        # Extract user data
        google_id = google_user_info.get('id')
        email = google_user_info.get('email')
        first_name = google_user_info.get('given_name', '')
        last_name = google_user_info.get('family_name', '')
        profile_picture_url = google_user_info.get('picture', '')
        
        # Check if user exists
        try:
            social_account = SocialAccount.objects.get(provider='google', uid=google_id)
            user = social_account.user
        except SocialAccount.DoesNotExist:
            try:
                user = CustomUser.objects.get(email=email)
                SocialAccount.objects.create(
                    user=user,
                    provider='google',
                    uid=google_id,
                    extra_data=google_user_info
                )
            except CustomUser.DoesNotExist:
                username = email.split('@')[0]
                base_username = username
                counter = 1
                while CustomUser.objects.filter(username=username).exists():
                    username = f"{base_username}{counter}"
                    counter += 1
                
                # Create user without profile picture first
                user = CustomUser.objects.create_user(
                    username=username,
                    email=email,
                    first_name=first_name,
                    last_name=last_name,
                    password=None
                )
                
                # Download and save profile picture if URL is provided
                if profile_picture_url:
                    try:
                        import requests
                        from django.core.files.base import ContentFile
                        from urllib.parse import urlparse
                        
                        response = requests.get(profile_picture_url)
                        if response.status_code == 200:
                            # Get file extension from URL
                            parsed_url = urlparse(profile_picture_url)
                            path = parsed_url.path
                            ext = path.split('.')[-1] if '.' in path else 'jpg'
                            
                            # Create filename
                            filename = f"google_profile_{user.id}.{ext}"
                            
                            # Save the image
                            user.profile_picture.save(filename, ContentFile(response.content), save=True)
                    except Exception as e:
                        print(f"[DEBUG] Failed to download profile picture: {e}")
                        # Continue without profile picture
                
                SocialAccount.objects.create(
                    user=user,
                    provider='google',
                    uid=google_id,
                    extra_data=google_user_info
                )
        
        # Update profile picture for existing users if they don't have one or if it's different
        print(f"[DEBUG] Current profile picture: {user.profile_picture}")
        print(f"[DEBUG] Profile picture URL from Google: {profile_picture_url}")
        
        # Always update profile picture for Google OAuth users to ensure it's local
        if profile_picture_url:
            try:
                import requests
                from django.core.files.base import ContentFile
                from urllib.parse import urlparse
                
                print(f"[DEBUG] Updating profile picture for user: {user.email}")
                response = requests.get(profile_picture_url)
                if response.status_code == 200:
                    # Get file extension from URL
                    parsed_url = urlparse(profile_picture_url)
                    path = parsed_url.path
                    ext = path.split('.')[-1] if '.' in path else 'jpg'
                    
                    # Create filename
                    filename = f"google_profile_{user.id}.{ext}"
                    
                    # Save the image
                    user.profile_picture.save(filename, ContentFile(response.content), save=True)
                    print(f"[DEBUG] Profile picture updated successfully")
            except Exception as e:
                print(f"[DEBUG] Failed to update profile picture: {e}")
        
        # Generate JWT tokens
        refresh = RefreshToken.for_user(user)
        access_token = refresh.access_token
        
        user_data = {
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'profile_picture': user.profile_picture.url if user.profile_picture else None,
            'is_artist': user.is_artist,
            'is_staff': user.is_staff,
            'is_superuser': user.is_superuser,
        }
        
        return Response({
            'access': str(access_token),
            'refresh': str(refresh),
            'user': user_data,
            'message': 'Login successful'
        })
        
    except Exception as e:
        return Response({
            'error': f'Authentication failed: {str(e)}'
        }, status=500)

def exchange_code_for_tokens(code):
    """
    Exchange authorization code for access token
    """
    try:
        import os
        client_id = os.getenv('GOOGLE_OAUTH_CLIENT_ID', '')  # Set in .env
        client_secret = os.getenv('GOOGLE_OAUTH_CLIENT_SECRET', '')  # Set in .env
        redirect_uri = os.getenv('GOOGLE_OAUTH_REDIRECT_URI', 'http://localhost:3000/auth/google/callback')
        
        response = requests.post('https://oauth2.googleapis.com/token', data={
            'client_id': client_id,
            'client_secret': client_secret,
            'code': code,
            'grant_type': 'authorization_code',
            'redirect_uri': redirect_uri,
        })
        
        if response.status_code == 200:
            return response.json()
        else:
            return None
    except Exception:
        return None

@api_view(['GET'])
@permission_classes([AllowAny])
def test_oauth_endpoint(request):
    """
    Test endpoint to verify OAuth is working
    """
    return Response({
        'message': 'OAuth endpoint is working!',
        'status': 'success'
    }) 