from django.shortcuts import render
from rest_framework import viewsets, status, permissions, filters
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated, IsAuthenticatedOrReadOnly, IsAdminUser
from django_filters.rest_framework import DjangoFilterBackend
from django.contrib.auth import get_user_model
from django.db.models import Q, Count, Sum
import timeago
from django.shortcuts import get_object_or_404
from django.core.exceptions import ObjectDoesNotExist
from .models import (
    Genre, Artist, Album, Song, Playlist, PlaylistSong,
    VoiceProfile, UserInteraction, UserFollow, SongRating,
    LibrarySong, LibraryAlbum, LibraryPlaylist
)
from .serializers import (
    UserSerializer, UserCreateSerializer, UserAdminSerializer, GenreSerializer, ArtistSerializer,
    AlbumSerializer, AlbumDetailSerializer, SongSerializer, PlaylistSerializer, PlaylistCreateSerializer,
    PlaylistSongSerializer, VoiceProfileSerializer, UserInteractionSerializer,
    UserFollowSerializer, SongRatingSerializer, SongDetailSerializer,
    ArtistDetailSerializer, SongStatsSerializer,
    UserStatsSerializer, LibrarySongSerializer, LibraryAlbumSerializer, LibraryPlaylistSerializer
)
import django_filters

# Place filter classes BEFORE the viewsets that use them
class SongFilter(django_filters.FilterSet):
    artist = django_filters.BaseInFilter(field_name='artist', lookup_expr='in')
    genre = django_filters.BaseInFilter(field_name='genre', lookup_expr='in')
    class Meta:
        model = Song
        fields = ['artist', 'genre', 'album', 'streaming_quality', 'is_explicit']

class AlbumFilter(django_filters.FilterSet):
    artist = django_filters.BaseInFilter(field_name='artist', lookup_expr='in')
    genre = django_filters.BaseInFilter(field_name='genre', lookup_expr='in')
    class Meta:
        model = Album
        fields = ['artist', 'genre', 'release_date']

User = get_user_model()

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny

@api_view(['GET'])
@permission_classes([AllowAny])
def api_home(request):
    """API Home endpoint with basic information"""
    return Response({
        'message': 'Music App API',
        'version': '1.0.0',
        'endpoints': {
            'users': '/api/users/',
            'genres': '/api/genres/',
            'artists': '/api/artists/',
            'albums': '/api/albums/',
            'songs': '/api/songs/',
            'playlists': '/api/playlists/',
            'voice-profiles': '/api/voice-profiles/',
            'ratings': '/api/ratings/',
            'admin': '/admin/',
        },
        'features': [
            'User registration and authentication',
            'Song upload and management',
            'Playlist creation and management',
            'Artist and album management',
            'Genre categorization',
            'User interactions (likes, follows, plays)',
            'Song ratings and reviews',
            'Voice profile management',
            'Search and filtering',
            'Trending and popular content'
        ]
    })

@api_view(['GET'])
@permission_classes([AllowAny])
def api_stats(request):
    """Get basic API statistics"""
    stats = {
        'total_users': User.objects.count(),
        'total_songs': Song.objects.filter(is_public=True).count(), # type: ignore[reportAttributeAccessIssue]
        'total_albums': Album.objects.count(), # type: ignore[reportAttributeAccessIssue]
        'total_artists': Artist.objects.count(), # type: ignore[reportAttributeAccessIssue]
        'total_playlists': Playlist.objects.filter(visibility='public').count(), # type: ignore[reportAttributeAccessIssue]
        'total_genres': Genre.objects.count(), # type: ignore[reportAttributeAccessIssue]
    }
    return Response(stats)

# --- API ViewSets ---
from rest_framework import viewsets, filters, status
from rest_framework.permissions import IsAuthenticatedOrReadOnly, IsAuthenticated
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend

class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['username', 'email', 'first_name', 'last_name', 'artist_name']
    ordering_fields = ['date_joined', 'username', 'followers_count']
    filterset_fields = ['is_artist', 'is_active']

    def get_permissions(self):
        if self.action == 'create':
            return [permissions.AllowAny()]
        elif self.action in ['destroy', 'update', 'partial_update']:
            return [permissions.IsAdminUser()]
        return super().get_permissions()

    def get_serializer_class(self):
        if self.action == 'create':
            return UserCreateSerializer
        elif self.action in ['update', 'partial_update']:
            return UserAdminSerializer
        return UserSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        # Ensure the user is active by default
        user.is_active = True
        user.save()
        headers = self.get_success_headers(serializer.data)
        return Response(UserSerializer(user, context={'request': request}).data, status=status.HTTP_201_CREATED, headers=headers)

class GenreViewSet(viewsets.ModelViewSet):
    queryset = Genre.objects.all() # type: ignore[reportAttributeAccessIssue]
    serializer_class = GenreSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'description']
    ordering_fields = ['name', 'created_at']

class ArtistViewSet(viewsets.ModelViewSet):
    queryset = Artist.objects.all() # type: ignore[reportAttributeAccessIssue]
    serializer_class = ArtistSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'bio']
    ordering_fields = ['name', 'followers_count', 'created_at']
    filterset_fields = ['verified']

    def get_permissions(self):
        if self.action in ['destroy', 'update', 'partial_update']:
            return [permissions.IsAdminUser()]
        return super().get_permissions()

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return ArtistDetailSerializer
        return ArtistSerializer

    @action(detail=True, methods=['get'])
    def stats(self, request, pk=None):
        """Get detailed statistics for an artist"""
        artist = self.get_object()
        
        # Get artist's songs and albums
        songs = artist.songs.filter(is_public=True)
        albums = artist.albums.all()
        
        # Calculate statistics
        total_plays = songs.aggregate(total=Sum('play_count'))['total'] or 0
        total_likes = songs.aggregate(total=Sum('likes_count'))['total'] or 0
        total_duration = songs.aggregate(total=Sum('duration'))['total'] or 0
        
        # Get top songs by play count
        top_songs = songs.order_by('-play_count')[:5]
        
        # Get latest albums
        latest_albums = albums.order_by('-release_date')[:4]
        
        stats = {
            'total_songs': songs.count(),
            'total_albums': albums.count(),
            'total_plays': total_plays,
            'total_likes': total_likes,
            'total_duration': total_duration,
            'top_songs': SongSerializer(top_songs, many=True, context={'request': request}).data,
            'latest_albums': AlbumSerializer(latest_albums, many=True, context={'request': request}).data,
        }
        
        return Response(stats)

class AlbumViewSet(viewsets.ModelViewSet):
    queryset = Album.objects.all() # type: ignore[reportAttributeAccessIssue]
    serializer_class = AlbumSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'description', 'artist__name']
    ordering_fields = ['title', 'release_date', 'total_tracks']
    filterset_class = AlbumFilter  # NEW
    filterset_fields = ['artist', 'genre', 'release_date']

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return AlbumDetailSerializer
        return AlbumSerializer

class SongViewSet(viewsets.ModelViewSet):
    queryset = Song.objects.filter(is_public=True) # type: ignore[reportAttributeAccessIssue]
    serializer_class = SongSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'lyrics', 'artist__name', 'album__title']
    ordering_fields = ['title', 'play_count', 'likes_count', 'created_at', 'duration']
    filterset_class = SongFilter  # NEW
    filterset_fields = ['artist', 'album', 'genre', 'streaming_quality', 'is_explicit']

    def perform_create(self, serializer):
        serializer.save(uploaded_by=self.request.user)

    @action(detail=True, methods=['post'], permission_classes=[AllowAny])
    def play(self, request, pk=None):
        """Record a play for the song"""
        song = self.get_object()
        song.play_count += 1
        song.save()
        
        # Also record user interaction if user is authenticated
        if request.user.is_authenticated:
            from django.contrib.contenttypes.models import ContentType
            content_type = ContentType.objects.get_for_model(Song)
            UserInteraction.objects.get_or_create(
                user=request.user,
                interaction_type='play',
                content_type=content_type,
                object_id=song.id
            )
        
        return Response({'message': 'Play recorded', 'play_count': song.play_count})

    @action(detail=True, methods=['post'])
    def like(self, request, pk=None):
        """Like a song"""
        song = self.get_object()
        from django.contrib.contenttypes.models import ContentType
        content_type = ContentType.objects.get_for_model(Song)
        
        # Check if already liked
        existing_like = UserInteraction.objects.filter(
            user=request.user,
            interaction_type='like',
            content_type=content_type,
            object_id=song.id
        ).first()
        
        if existing_like:
            # Unlike
            existing_like.delete()
            song.likes_count = max(0, song.likes_count - 1)
            song.save()
            return Response({'message': 'Song unliked', 'liked': False, 'likes_count': song.likes_count})
        else:
            # Like
            UserInteraction.objects.create(
                user=request.user,
                interaction_type='like',
                content_type=content_type,
                object_id=song.id
            )
            song.likes_count += 1
            song.save()
            return Response({'message': 'Song liked', 'liked': True, 'likes_count': song.likes_count})

    @action(detail=True, methods=['post'], permission_classes=[AllowAny])
    def update_metadata(self, request, pk=None):
        """Update song metadata like duration"""
        song = self.get_object()
        duration = request.data.get('duration')
        
        if duration and duration > 0:
            song.duration = int(duration)
            song.save()
            return Response({
                'message': 'Metadata updated',
                'duration': song.duration,
                'duration_formatted': f"{song.duration // 60}:{(song.duration % 60):02d}"
            })
        
        return Response({'message': 'Invalid duration'}, status=400)

class PlaylistViewSet(viewsets.ModelViewSet):
    queryset = Playlist.objects.filter(visibility='public') # type: ignore[reportAttributeAccessIssue]
    serializer_class = PlaylistSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'description', 'owner__username']
    ordering_fields = ['title', 'created_at', 'followers_count', 'total_tracks']
    filterset_fields = ['visibility', 'owner']

class VoiceProfileViewSet(viewsets.ModelViewSet):
    queryset = VoiceProfile.objects.all() # type: ignore[reportAttributeAccessIssue]
    serializer_class = VoiceProfileSerializer
    permission_classes = [IsAuthenticated]

class SongRatingViewSet(viewsets.ModelViewSet):
    queryset = SongRating.objects.all() # type: ignore[reportAttributeAccessIssue]
    serializer_class = SongRatingSerializer
    permission_classes = [IsAuthenticated]

# --- UserFollowViewSet for following/unfollowing users ---
class UserFollowViewSet(viewsets.ModelViewSet):
    queryset = UserFollow.objects.all()
    serializer_class = UserFollowSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    ordering_fields = ['created_at']
    filterset_fields = ['follower', 'following']

    def perform_create(self, serializer):
        if not self.request.user or not self.request.user.is_authenticated:
            from rest_framework.exceptions import NotAuthenticated
            raise NotAuthenticated('You must be logged in to follow users.')
        try:
            serializer.save(follower=self.request.user)
        except Exception as e:
            import logging
            logging.exception('Error in UserFollowViewSet.perform_create')
            from rest_framework.exceptions import APIException
            raise APIException(f'Failed to create follow: {str(e)}')

    def get_queryset(self):
        user = self.request.user
        if not user or not user.is_authenticated:
            return UserFollow.objects.none()
        qs = UserFollow.objects.all()
        follower_id = self.request.query_params.get('follower')
        following_id = self.request.query_params.get('following')
        if follower_id:
            qs = qs.filter(follower_id=follower_id)
        if following_id:
            qs = qs.filter(following_id=following_id)
        return qs

class LibrarySongViewSet(viewsets.ModelViewSet):
    serializer_class = LibrarySongSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return LibrarySong.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def destroy(self, request, *args, **kwargs):
        # Find the library item by song ID
        song_id = kwargs.get('pk')
        try:
            library_item = LibrarySong.objects.get(user=request.user, song_id=song_id)  # type: ignore[reportAttributeAccessIssue]
            library_item.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except ObjectDoesNotExist:
            return Response(status=status.HTTP_404_NOT_FOUND)

class LibraryAlbumViewSet(viewsets.ModelViewSet):
    serializer_class = LibraryAlbumSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return LibraryAlbum.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def destroy(self, request, *args, **kwargs):
        # Find the library item by album ID
        album_id = kwargs.get('pk')
        try:
            library_item = LibraryAlbum.objects.get(user=request.user, album_id=album_id)  # type: ignore[reportAttributeAccessIssue]
            library_item.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except ObjectDoesNotExist:
            return Response(status=status.HTTP_404_NOT_FOUND)

class LibraryPlaylistViewSet(viewsets.ModelViewSet):
    serializer_class = LibraryPlaylistSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return LibraryPlaylist.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def destroy(self, request, *args, **kwargs):
        # Find the library item by playlist ID
        playlist_id = kwargs.get('pk')
        try:
            library_item = LibraryPlaylist.objects.get(user=request.user, playlist_id=playlist_id)  # type: ignore[reportAttributeAccessIssue]
            library_item.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except ObjectDoesNotExist:
            return Response(status=status.HTTP_404_NOT_FOUND)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def whoami(request):
    print("whoami user:", request.user, request.user.is_authenticated)
    return Response({'email': request.user.email, 'id': request.user.id})

@api_view(['POST'])
@permission_classes([AllowAny])
def logout_view(request):
    from django.contrib.auth import logout
    logout(request)
    return Response({"detail": "Logged out successfully."})

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def current_user_view(request):
    serializer = UserSerializer(request.user, context={'request': request})
    return Response(serializer.data)

@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_current_user(request):
    """Update current user's profile information"""
    user = request.user
    data = request.data.copy()
    
    # Handle password change
    if 'current_password' in data and 'new_password' in data:
        if not user.check_password(data['current_password']):
            return Response({'detail': 'Current password is incorrect'}, status=status.HTTP_400_BAD_REQUEST)
        user.set_password(data['new_password'])
        user.save()
        return Response({'detail': 'Password updated successfully'})
    
    # Handle regular profile updates
    serializer = UserSerializer(user, data=data, partial=True, context={'request': request})
    
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_current_user(request):
    """Delete current user's account"""
    user = request.user
    user.delete()
    return Response({'detail': 'Account deleted successfully'}, status=status.HTTP_204_NO_CONTENT)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def current_user_favorites(request):
    from django.contrib.contenttypes.models import ContentType
    song_type = ContentType.objects.get(app_label='music', model='song')
    liked_interactions = UserInteraction.objects.filter(user=request.user, interaction_type='like', content_type=song_type)  # type: ignore[reportAttributeAccessIssue]
    song_ids = liked_interactions.values_list('object_id', flat=True)
    songs = Song.objects.filter(id__in=song_ids)  # type: ignore[reportAttributeAccessIssue]
    serializer = SongSerializer(songs, many=True, context={'request': request})
    return Response(serializer.data)

@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_recent_users(request):
    users = User.objects.order_by('-date_joined')[:10]
    serializer = UserSerializer(users, many=True, context={'request': request})
    return Response({'results': serializer.data})

@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_recent_songs(request):
    songs = Song.objects.order_by('-created_at')[:10]  # type: ignore[reportAttributeAccessIssue]
    serializer = SongSerializer(songs, many=True, context={'request': request})
    return Response({'results': serializer.data})

@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_flagged_content(request):
    songs = Song.objects.filter(is_flagged=True)[:10] if hasattr(Song, 'is_flagged') else []  # type: ignore[reportAttributeAccessIssue]
    serializer = SongSerializer(songs, many=True, context={'request': request})
    return Response({'results': serializer.data})

@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_stats(request):
    stats = {
        'totalUsers': User.objects.count(),
        'activeUsers': User.objects.filter(is_active=True).count(),
        'totalSongs': Song.objects.count(),  # type: ignore[reportAttributeAccessIssue]
        'publicSongs': Song.objects.filter(is_public=True).count(),  # type: ignore[reportAttributeAccessIssue]
        'totalUploads': Song.objects.count(),  # type: ignore[reportAttributeAccessIssue]
        'flaggedContent': Song.objects.filter(is_flagged=True).count() if hasattr(Song, 'is_flagged') else 0,  # type: ignore[reportAttributeAccessIssue]
        'serverLoad': 10,  # Placeholder
        'storageUsed': 10, # Placeholder
    }
    return Response(stats)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_recent_activity(request):
    """
    Get user's recent activity based on their interactions
    """
    try:
        user = request.user
        activities = []
        
        # Get recent library additions
        recent_library_songs = LibrarySong.objects.filter(user=user).order_by('-added_at')[:5]
        for lib_song in recent_library_songs:
            activities.append({
                'id': f"lib_song_{lib_song.id}",
                'type': 'add',
                'title': f'Added "{lib_song.song.title}" to library',
                'description': f'by {lib_song.song.artist.name} • {timeago.format(lib_song.added_at, datetime.now())}',
                'timestamp': lib_song.added_at.isoformat(),
                'icon': 'plus',
                'color': 'text-blue-400'
            })
        
        # Get recent playlist creations
        recent_playlists = Playlist.objects.filter(owner=user).order_by('-created_at')[:3]
        for playlist in recent_playlists:
            activities.append({
                'id': f"playlist_{playlist.id}",
                'type': 'create',
                'title': f'Created "{playlist.title}"',
                'description': f'playlist • {timeago.format(playlist.created_at, datetime.now())}',
                'timestamp': playlist.created_at.isoformat(),
                'icon': 'plus',
                'color': 'text-green-400'
            })
        
        # Get recent follows (if you have a follow system)
        # This would depend on your UserFollow model implementation
        
        # Sort by timestamp and return top 10
        activities.sort(key=lambda x: x['timestamp'], reverse=True)
        return Response(activities[:10])
        
    except Exception as e:
        return Response({'error': str(e)}, status=500)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_favorite_genres(request):
    """
    Get user's favorite genres based on their library and listening history
    """
    try:
        user = request.user
        
        # Get all songs in user's library
        library_songs = LibrarySong.objects.filter(user=user).select_related('song__genre')
        
        # Count genres
        genre_counts = {}
        total_songs = len(library_songs)
        
        for lib_song in library_songs:
            if lib_song.song.genre:
                genre_name = lib_song.song.genre.name
                genre_counts[genre_name] = genre_counts.get(genre_name, 0) + 1
        
        # Convert to percentage and sort
        favorite_genres = []
        for genre_name, count in genre_counts.items():
            percentage = round((count / total_songs) * 100) if total_songs > 0 else 0
            favorite_genres.append({
                'name': genre_name,
                'percentage': percentage,
                'count': count
            })
        
        # Sort by percentage descending and return top 5
        favorite_genres.sort(key=lambda x: x['percentage'], reverse=True)
        
        return Response(favorite_genres[:5])
        
    except Exception as e:
        return Response({'error': str(e)}, status=500)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def artist_recent_activity(request):
    """
    Get artist's recent activity (for artist dashboard)
    """
    try:
        user = request.user
        
        # Check if user is an artist
        if not user.is_artist:
            return Response({'error': 'User is not an artist'}, status=403)
        
        activities = []
        
        # Get recent song uploads
        recent_songs = Song.objects.filter(uploaded_by=user).order_by('-created_at')[:5]
        for song in recent_songs:
            activities.append({
                'type': 'upload',
                'text': f'Uploaded "{song.title}"',
                'time': timeago.format(song.created_at, datetime.now()),
                'icon': 'music'
            })
        
        # Get recent profile updates
        if user.updated_at and user.updated_at != user.date_joined:
            activities.append({
                'type': 'profile',
                'text': 'Profile updated',
                'time': timeago.format(user.updated_at, datetime.now()),
                'icon': 'edit'
            })
        
        # Get recent followers (if you have a follow system)
        # This would depend on your UserFollow model implementation
        
        return Response(activities[:10])
        
    except Exception as e:
        return Response({'error': str(e)}, status=500)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def artist_device_stats(request):
    """
    Get artist's device statistics (mock data for now, can be enhanced with real analytics)
    """
    try:
        user = request.user
        
        # Check if user is an artist
        if not user.is_artist:
            return Response({'error': 'User is not an artist'}, status=403)
        
        # For now, return mock data based on user's total plays
        total_plays = Song.objects.filter(uploaded_by=user).aggregate(
            total=Sum('play_count')
        )['total'] or 0
        
        # Generate realistic device stats based on total plays
        mobile_percentage = min(70, max(40, 60 + (total_plays % 20)))
        desktop_percentage = min(50, max(20, 30 + (total_plays % 15)))
        tablet_percentage = 100 - mobile_percentage - desktop_percentage
        
        device_stats = [
            { 'name': 'Mobile', 'value': mobile_percentage, 'color': '#a855f7' },
            { 'name': 'Desktop', 'value': desktop_percentage, 'color': '#6366f1' },
            { 'name': 'Tablet', 'value': tablet_percentage, 'color': '#f59e42' }
        ]
        
        return Response(device_stats)
        
    except Exception as e:
        return Response({'error': str(e)}, status=500)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def save_onboarding_picks(request):
    """Save onboarding picks (favorite artists and genres) for the current user and mark onboarding as complete."""
    user = request.user
    artist_ids = request.data.get('artist_ids', [])
    genre_ids = request.data.get('genre_ids', [])
    user.has_completed_onboarding = True
    user.onboarding_artist_ids = artist_ids
    user.onboarding_genre_ids = genre_ids
    user.save()
    return Response({'message': 'Onboarding completed', 'artist_ids': artist_ids, 'genre_ids': genre_ids, 'has_completed_onboarding': True})
