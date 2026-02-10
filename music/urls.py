from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views
from .serializers import EmailTokenObtainPairView
from . import oauth_views

# Create a router and register our viewsets with it
router = DefaultRouter()
router.register(r'users', views.UserViewSet)
router.register(r'genres', views.GenreViewSet)
router.register(r'artists', views.ArtistViewSet)
router.register(r'albums', views.AlbumViewSet)
router.register(r'songs', views.SongViewSet)
router.register(r'playlists', views.PlaylistViewSet)
router.register(r'voice-profiles', views.VoiceProfileViewSet)
router.register(r'ratings', views.SongRatingViewSet)
router.register(r'userfollows', views.UserFollowViewSet)
router.register(r'library/songs', views.LibrarySongViewSet, basename='librarysong')
router.register(r'library/albums', views.LibraryAlbumViewSet, basename='libraryalbum')
router.register(r'library/playlists', views.LibraryPlaylistViewSet, basename='libraryplaylist')

# The API URLs are now determined automatically by the router
urlpatterns = [
    path('', views.api_home, name='api_home'),
    path('stats/', views.api_stats, name='api_stats'),
    path('users/me/', views.current_user_view, name='current-user'),
    path('users/me/update/', views.update_current_user, name='update-current-user'),
    path('users/me/delete/', views.delete_current_user, name='delete-current-user'),
    path('users/me/onboarding/', views.save_onboarding_picks, name='save-onboarding-picks'),  # NEW ENDPOINT
    path('api-auth/', include('rest_framework.urls')),
    path('whoami/', views.whoami, name='whoami'),
    path('logout/', views.logout_view, name='logout'),
    path('admin/users/recent/', views.admin_recent_users, name='admin-recent-users'),
    path('admin/songs/recent/', views.admin_recent_songs, name='admin-recent-songs'),
    path('admin/content/flagged/', views.admin_flagged_content, name='admin-flagged-content'),
    path('admin/stats/', views.admin_stats, name='admin-stats'),
    
    # User activity and analytics
    path('users/me/activity/', views.user_recent_activity, name='user-recent-activity'),
    path('users/me/favorite-genres/', views.user_favorite_genres, name='user-favorite-genres'),
    path('artists/me/activity/', views.artist_recent_activity, name='artist-recent-activity'),
    path('artists/me/device-stats/', views.artist_device_stats, name='artist-device-stats'),
    
    path('', include(router.urls)),
    # path('api/token/', EmailTokenObtainPairView.as_view(), name='token_obtain_pair'),
    
    # OAuth URLs
    path('auth/google/callback/', oauth_views.google_oauth_callback, name='google_oauth_callback'),
    path('auth/google/url/', oauth_views.google_oauth_url, name='google_oauth_url'),
    path('auth/google/exchange/', oauth_views.google_oauth_exchange_code, name='google_oauth_exchange'),
    path('auth/test/', oauth_views.test_oauth_endpoint, name='test_oauth'),
] 