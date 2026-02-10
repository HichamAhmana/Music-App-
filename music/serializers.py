from rest_framework import serializers
from django.contrib.auth import get_user_model
from django.core.exceptions import ObjectDoesNotExist
from .models import (
    Genre, Artist, Album, Song, Playlist, PlaylistSong,
    VoiceProfile, UserInteraction, UserFollow, SongRating,
    LibrarySong, LibraryAlbum, LibraryPlaylist
)
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.views import TokenObtainPairView
from django.contrib.auth import authenticate
from django.db.models import Sum

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    """Serializer for User model"""
    artist_id = serializers.SerializerMethodField()

    def get_artist_id(self, obj):
        try:
            return obj.artist.id if obj.artist else None
        except Exception:
            return None

    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name',
            'bio', 'profile_picture', 'date_of_birth', 'is_artist',
            'artist_name', 'followers_count', 'following_count',
            'date_joined', 'last_login',
            'is_staff', 'is_superuser',
            'artist_id',
            'has_completed_onboarding',
            'onboarding_artist_ids',  # NEW FIELD
            'onboarding_genre_ids',   # NEW FIELD
        ]
        read_only_fields = ['id', 'date_joined', 'last_login', 'followers_count', 'following_count', 'is_staff', 'is_superuser', 'artist_id']


class UserCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating new users"""
    password = serializers.CharField(write_only=True)
    password_confirm = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = [
            'username', 'email', 'password', 'password_confirm',
            'first_name', 'last_name', 'bio', 'is_artist', 'artist_name'
        ]

    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError("Passwords don't match")
        return attrs

    def create(self, validated_data):
        validated_data.pop('password_confirm')
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user


class UserAdminSerializer(serializers.ModelSerializer):
    """Admin serializer for updating user permissions and staff status"""
    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name',
            'bio', 'profile_picture', 'date_of_birth', 'is_artist',
            'artist_name', 'followers_count', 'following_count',
            'date_joined', 'last_login', 'is_active',
            'is_staff', 'is_superuser',
        ]
        read_only_fields = ['id', 'date_joined', 'last_login', 'followers_count', 'following_count']


class GenreSerializer(serializers.ModelSerializer):
    """Serializer for Genre model"""
    song_count = serializers.SerializerMethodField()

    class Meta:
        model = Genre
        fields = ['id', 'name', 'description', 'created_at', 'song_count']
        read_only_fields = ['id', 'created_at', 'song_count']

    def get_song_count(self, obj):
        return obj.songs.filter(is_public=True).count()


class ArtistSerializer(serializers.ModelSerializer):
    song_count = serializers.SerializerMethodField()
    total_plays = serializers.SerializerMethodField()
    user_id = serializers.SerializerMethodField()

    def get_user_id(self, obj):
        return obj.user.id if obj.user else None

    class Meta:
        model = Artist
        fields = [
            'id', 'name', 'bio', 'profile_picture', 'verified',
            'followers_count', 'created_at', 'updated_at',
            'song_count', 'total_plays',
            'user_id',
        ]
        read_only_fields = ['id', 'followers_count', 'created_at', 'updated_at', 'song_count', 'total_plays', 'user_id']

    def get_song_count(self, obj):
        return obj.songs.count()

    def get_total_plays(self, obj):
        return obj.songs.aggregate(total=Sum('play_count'))['total'] or 0


class AlbumSerializer(serializers.ModelSerializer):
    """Serializer for Album model"""
    artist = ArtistSerializer(read_only=True)
    artist_id = serializers.IntegerField(write_only=True)
    genre = GenreSerializer(read_only=True)
    genre_id = serializers.IntegerField(write_only=True, required=False, allow_null=True)
    duration_formatted = serializers.SerializerMethodField()
    cover_image = serializers.SerializerMethodField()

    class Meta:
        model = Album
        fields = [
            'id', 'title', 'artist', 'artist_id', 'cover_image',
            'release_date', 'genre', 'genre_id', 'description',
            'total_tracks', 'duration', 'duration_formatted', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'total_tracks', 'duration', 'created_at', 'updated_at']

    def get_duration_formatted(self, obj):
        if obj.duration:
            minutes = obj.duration // 60
            seconds = obj.duration % 60
            return f"{minutes}:{seconds:02d}"
        return "0:00"

    def get_cover_image(self, obj):
        request = self.context.get('request', None)
        if obj.cover_image:
            url = obj.cover_image.url
            if request is not None:
                return request.build_absolute_uri(url)
            return url
        return None


class SongSerializer(serializers.ModelSerializer):
    """Serializer for Song model"""
    artist = ArtistSerializer(read_only=True)
    artist_id = serializers.IntegerField(write_only=True)
    album = AlbumSerializer(read_only=True)  # CHANGED: was PrimaryKeyRelatedField
    album_id = serializers.IntegerField(write_only=True, required=False, allow_null=True)
    genre = GenreSerializer(read_only=True)
    genre_id = serializers.IntegerField(write_only=True, required=False, allow_null=True)
    uploaded_by = UserSerializer(read_only=True)
    duration_formatted = serializers.SerializerMethodField()
    cover_image = serializers.SerializerMethodField()
    audio_file = serializers.SerializerMethodField()
    file_size_mb = serializers.SerializerMethodField()

    class Meta:
        model = Song
        fields = [
            'id', 'title', 'artist', 'artist_id', 'album', 'album_id',
            'genre', 'genre_id', 'audio_file', 'duration', 'duration_formatted',
            'file_size', 'file_size_mb', 'streaming_quality', 'lyrics', 'track_number',
            'play_count', 'likes_count', 'is_explicit', 'is_public',
            'uploaded_by', 'created_at', 'updated_at',
            'cover_image', 'bpm', 'key', 'waveform'
        ]
        read_only_fields = [
            'id', 'duration', 'file_size', 'play_count', 'likes_count',
            'uploaded_by', 'created_at', 'updated_at'
        ]

    def get_duration_formatted(self, obj):
        if obj.duration:
            minutes = obj.duration // 60
            seconds = obj.duration % 60
            return f"{minutes}:{seconds:02d}"
        return "0:00"

    def get_cover_image(self, obj):
        request = self.context.get('request', None)
        # First try to get the song's own cover image
        if obj.cover_image:
            url = obj.cover_image.url
            if request is not None:
                return request.build_absolute_uri(url)
            return url
        # If no song cover image, try to get the album's cover image
        elif obj.album and obj.album.cover_image:
            url = obj.album.cover_image.url
            if request is not None:
                return request.build_absolute_uri(url)
            return url
        return None

    def get_audio_file(self, obj):
        """Get the full URL for the audio file"""
        request = self.context.get('request', None)
        if obj.audio_file:
            url = obj.audio_file.url
            if request is not None:
                return request.build_absolute_uri(url)
            return url
        return None

    def get_file_size_mb(self, obj):
        """Format file size in MB"""
        if obj.file_size:
            return round(obj.file_size / (1024 * 1024), 2)
        return None


class PlaylistSongSerializer(serializers.ModelSerializer):
    """Serializer for PlaylistSong model"""
    song = SongSerializer(read_only=True)
    song_id = serializers.IntegerField(write_only=True)

    class Meta:
        model = PlaylistSong
        fields = ['id', 'playlist', 'song', 'song_id', 'position', 'added_at']
        read_only_fields = ['id', 'added_at']


class PlaylistSerializer(serializers.ModelSerializer):
    """Serializer for Playlist model"""
    owner = UserSerializer(read_only=True)
    songs = PlaylistSongSerializer(source='playlist_songs', many=True, read_only=True)
    duration_formatted = serializers.SerializerMethodField()

    class Meta:
        model = Playlist
        fields = [
            'id', 'title', 'description', 'owner', 'songs',
            'cover_image', 'visibility', 'total_tracks',
            'duration', 'duration_formatted', 'followers_count',
            'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'owner', 'total_tracks', 'duration',
            'followers_count', 'created_at', 'updated_at'
        ]

    def get_duration_formatted(self, obj):
        if obj.duration:
            minutes = obj.duration // 60
            seconds = obj.duration % 60
            return f"{minutes}:{seconds:02d}"
        return "0:00"


class PlaylistCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating playlists"""
    class Meta:
        model = Playlist
        fields = ['title', 'description', 'cover_image', 'visibility']


class VoiceProfileSerializer(serializers.ModelSerializer):
    """Serializer for VoiceProfile model"""
    user = UserSerializer(read_only=True)

    class Meta:
        model = VoiceProfile
        fields = ['id', 'user', 'voice_sample', 'is_active', 'created_at', 'updated_at']
        read_only_fields = ['id', 'user', 'created_at', 'updated_at']


class UserInteractionSerializer(serializers.ModelSerializer):
    """Serializer for UserInteraction model"""
    user = UserSerializer(read_only=True)

    class Meta:
        model = UserInteraction
        fields = ['id', 'user', 'interaction_type', 'content_type', 'object_id', 'created_at']
        read_only_fields = ['id', 'user', 'created_at']


class UserFollowSerializer(serializers.ModelSerializer):
    """Serializer for UserFollow model"""
    follower = UserSerializer(read_only=True)
    following = serializers.PrimaryKeyRelatedField(queryset=User.objects.all())

    class Meta:
        model = UserFollow
        fields = ['id', 'follower', 'following', 'created_at']
        read_only_fields = ['id', 'follower', 'created_at']


class SongRatingSerializer(serializers.ModelSerializer):
    """Serializer for SongRating model"""
    user = UserSerializer(read_only=True)
    song = SongSerializer(read_only=True)

    class Meta:
        model = SongRating
        fields = ['id', 'user', 'song', 'rating', 'review', 'created_at', 'updated_at']
        read_only_fields = ['id', 'user', 'song', 'created_at', 'updated_at']


# Nested serializers for detailed views
class SongDetailSerializer(SongSerializer):
    """Detailed serializer for Song with full album and artist info"""
    class Meta(SongSerializer.Meta):
        fields = SongSerializer.Meta.fields + ['album']


class AlbumDetailSerializer(AlbumSerializer):
    """Detailed serializer for Album with songs"""
    songs = SongSerializer(many=True, read_only=True)

    class Meta(AlbumSerializer.Meta):
        fields = AlbumSerializer.Meta.fields + ['songs']


class ArtistDetailSerializer(ArtistSerializer):
    """Detailed serializer for Artist with albums and songs"""
    albums = AlbumSerializer(many=True, read_only=True)
    songs = SongSerializer(many=True, read_only=True)

    class Meta(ArtistSerializer.Meta):
        fields = ArtistSerializer.Meta.fields + ['albums', 'songs']


# Statistics serializers
class SongStatsSerializer(serializers.ModelSerializer):
    """Serializer for song statistics"""
    class Meta:
        model = Song
        fields = ['id', 'title', 'play_count', 'likes_count', 'created_at']


class UserStatsSerializer(serializers.ModelSerializer):
    """Serializer for user statistics"""
    total_playlists = serializers.SerializerMethodField()
    total_uploaded_songs = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'username', 'followers_count', 'following_count',
            'total_playlists', 'total_uploaded_songs'
        ]

    def get_total_playlists(self, obj):
        return obj.playlists.count()

    def get_total_uploaded_songs(self, obj):
        return obj.uploaded_songs.count()


class EmailTokenObtainPairSerializer(TokenObtainPairSerializer):
    username_field = User.EMAIL_FIELD  # Expect 'email' field

    def validate(self, attrs):
        email = attrs.get('email')
        password = attrs.get('password')
        print(f"[DEBUG] Attempting login with email: {email}, password: {password}")
        user_model = get_user_model()
        try:
            user = user_model.objects.get(email=email)
            print(f"[DEBUG] Found user: {user}")
        except user_model.DoesNotExist:
            print("[DEBUG] No user found with that email.")
            raise serializers.ValidationError({'detail': 'No active account found with the given credentials'})
        if not user.check_password(password):
            print("[DEBUG] Password check failed.")
            raise serializers.ValidationError({'detail': 'No active account found with the given credentials'})
        if not user.is_active:
            print("[DEBUG] User is not active.")
            raise serializers.ValidationError({'detail': 'User account is disabled.'})
        print("[DEBUG] Authentication successful, generating token.")
        data = super().validate({'email': email, 'password': password})
        return data


class EmailTokenObtainPairView(TokenObtainPairView):
    serializer_class = EmailTokenObtainPairSerializer

    def post(self, request, *args, **kwargs):
        print("[DEBUG] EmailTokenObtainPairView POST called")
        print("[DEBUG] Incoming data:", request.data)
        return super().post(request, *args, **kwargs)


class LibrarySongSerializer(serializers.ModelSerializer):
    song = SongSerializer(read_only=True)
    song_id = serializers.IntegerField(write_only=True)
    
    class Meta:
        model = LibrarySong
        fields = ['id', 'user', 'song', 'song_id', 'added_at']
        read_only_fields = ['id', 'user', 'added_at']

    def create(self, validated_data):
        song_id = validated_data.pop('song_id')
        try:
            song = Song.objects.get(id=song_id)  # type: ignore[reportAttributeAccessIssue]
            return LibrarySong.objects.create(song=song, **validated_data)  # type: ignore[reportAttributeAccessIssue]
        except ObjectDoesNotExist:
            raise serializers.ValidationError({'song_id': 'Song not found'})

class LibraryAlbumSerializer(serializers.ModelSerializer):
    album = AlbumSerializer(read_only=True)
    album_id = serializers.IntegerField(write_only=True)
    
    class Meta:
        model = LibraryAlbum
        fields = ['id', 'user', 'album', 'album_id', 'added_at']
        read_only_fields = ['id', 'user', 'added_at']

    def create(self, validated_data):
        album_id = validated_data.pop('album_id')
        try:
            album = Album.objects.get(id=album_id)  # type: ignore[reportAttributeAccessIssue]
            return LibraryAlbum.objects.create(album=album, **validated_data)  # type: ignore[reportAttributeAccessIssue]
        except ObjectDoesNotExist:
            raise serializers.ValidationError({'album_id': 'Album not found'})

class LibraryPlaylistSerializer(serializers.ModelSerializer):
    playlist = PlaylistSerializer(read_only=True)
    playlist_id = serializers.IntegerField(write_only=True)
    
    class Meta:
        model = LibraryPlaylist
        fields = ['id', 'user', 'playlist', 'playlist_id', 'added_at']
        read_only_fields = ['id', 'user', 'added_at'] 

    def create(self, validated_data):
        playlist_id = validated_data.pop('playlist_id')
        try:
            playlist = Playlist.objects.get(id=playlist_id)  # type: ignore[reportAttributeAccessIssue]
            return LibraryPlaylist.objects.create(playlist=playlist, **validated_data)  # type: ignore[reportAttributeAccessIssue]
        except ObjectDoesNotExist:
            raise serializers.ValidationError({'playlist_id': 'Playlist not found'}) 