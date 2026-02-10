from django.db import models
from django.contrib.auth.models import AbstractUser
from django.core.validators import FileExtensionValidator, MinValueValidator, MaxValueValidator
from django.utils import timezone
from django.contrib.contenttypes.models import ContentType
from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
import os
import uuid
from django.conf import settings


def song_upload_path(instance, filename):
    """Generate file path for song uploads"""
    ext = filename.split('.')[-1]
    filename = f"{uuid.uuid4()}.{ext}"
    return os.path.join('songs', filename)


def voice_profile_upload_path(instance, filename):
    """Generate file path for voice profile uploads"""
    ext = filename.split('.')[-1]
    filename = f"{uuid.uuid4()}.{ext}"
    return os.path.join('voice_profiles', filename)


def album_cover_upload_path(instance, filename):
    """Generate file path for album cover uploads"""
    ext = filename.split('.')[-1]
    filename = f"{uuid.uuid4()}.{ext}"
    return os.path.join('album_covers', filename)


def profile_picture_upload_path(instance, filename):
    """Generate file path for profile picture uploads"""
    ext = filename.split('.')[-1]
    filename = f"{uuid.uuid4()}.{ext}"
    return os.path.join('profile_pictures', filename)


class User(AbstractUser):
    """Custom User model with additional fields for music app"""
    email = models.EmailField(unique=True)
    bio = models.TextField(max_length=500, blank=True)
    profile_picture = models.ImageField(
        upload_to=profile_picture_upload_path,
        blank=True,
        null=True
    )
    date_of_birth = models.DateField(blank=True, null=True)
    is_artist = models.BooleanField(default=False)  # type: ignore[reportArgumentType]
    artist_name = models.CharField(max_length=100, blank=True)
    followers_count = models.PositiveIntegerField(default=0)  # type: ignore[reportArgumentType]
    following_count = models.PositiveIntegerField(default=0)  # type: ignore[reportArgumentType]
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    has_completed_onboarding = models.BooleanField(default=False)  # NEW FIELD
    onboarding_artist_ids = models.JSONField(default=list, blank=True, null=True)  # NEW FIELD
    onboarding_genre_ids = models.JSONField(default=list, blank=True, null=True)  # NEW FIELD

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']

    def __str__(self):
        return self.email

    def get_content_type(self):
        """Get content type for this model"""
        return ContentType.objects.get_for_model(self)


class Genre(models.Model):
    """Music genre model"""
    name = models.CharField(max_length=50, unique=True)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

    class Meta:
        ordering = ['name']


class Artist(models.Model):
    """Artist model (can be separate from User for featured artists)"""
    user = models.OneToOneField('User', on_delete=models.CASCADE, related_name='artist', null=True, blank=True)
    name = models.CharField(max_length=100)
    bio = models.TextField(blank=True)
    profile_picture = models.ImageField(
        upload_to=profile_picture_upload_path,
        blank=True,
        null=True
    )
    verified = models.BooleanField(default=False)  # type: ignore[reportArgumentType]
    followers_count = models.PositiveIntegerField(default=0)  # type: ignore[reportArgumentType]
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name

    def get_content_type(self):
        """Get content type for this model"""
        return ContentType.objects.get_for_model(self)

    class Meta:
        ordering = ['name']


class Album(models.Model):
    """Album model"""
    title = models.CharField(max_length=200)
    artist = models.ForeignKey(
        Artist,
        on_delete=models.CASCADE,
        related_name='albums'
    )
    cover_image = models.ImageField(
        upload_to=album_cover_upload_path,
        blank=True,
        null=True
    )
    release_date = models.DateField()
    genre = models.ForeignKey(
        Genre,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='albums'
    )
    description = models.TextField(blank=True)
    total_tracks = models.PositiveIntegerField(default=0)  # type: ignore[reportArgumentType]
    duration = models.PositiveIntegerField(default=0)  # type: ignore[reportArgumentType]  # in seconds
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.title} - {self.artist.name}"

    def get_content_type(self):
        """Get content type for this model"""
        return ContentType.objects.get_for_model(self)

    def update_track_count(self):
        """Update the total_tracks count based on actual songs in album"""
        self.total_tracks = self.songs.count()  # type: ignore[reportAttributeAccessIssue]
        self.save(update_fields=['total_tracks'])

    def update_duration(self):
        """Update the total duration based on songs in album"""
        total_duration = sum(song.duration for song in self.songs.all())  # type: ignore[reportAttributeAccessIssue]
        self.duration = total_duration
        self.save(update_fields=['duration'])

    class Meta:
        ordering = ['-release_date']


class Song(models.Model):
    """Song model"""
    STREAMING_QUALITY_CHOICES = [
        ('low', 'Low Quality'),
        ('medium', 'Medium Quality'),
        ('high', 'High Quality'),
        ('lossless', 'Lossless'),
    ]

    title = models.CharField(max_length=200)
    artist = models.ForeignKey(
        Artist,
        on_delete=models.CASCADE,
        related_name='songs'
    )
    album = models.ForeignKey(
        Album,
        on_delete=models.CASCADE,
        related_name='songs',
        blank=True,
        null=True
    )
    genre = models.ForeignKey(
        Genre,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='songs'
    )
    cover_image = models.ImageField(
        upload_to='song_covers/',
        blank=True,
        null=True
    )
    audio_file = models.FileField(
        upload_to=song_upload_path,  # type: ignore[reportArgumentType]
        validators=[FileExtensionValidator(allowed_extensions=['mp3', 'wav', 'flac', 'm4a'])]
    )
    duration = models.PositiveIntegerField(default=0)  # type: ignore[reportArgumentType]  # in seconds
    file_size = models.PositiveIntegerField(default=0)  # type: ignore[reportArgumentType]  # in bytes
    streaming_quality = models.CharField(
        max_length=10,
        choices=STREAMING_QUALITY_CHOICES,
        default='medium'
    )
    lyrics = models.TextField(blank=True)
    track_number = models.PositiveIntegerField(default=1)  # type: ignore[reportArgumentType]
    play_count = models.PositiveIntegerField(default=0)  # type: ignore[reportArgumentType]
    likes_count = models.PositiveIntegerField(default=0)  # type: ignore[reportArgumentType]
    is_explicit = models.BooleanField(default=False)# type: ignore[reportArgumentType]
    is_public = models.BooleanField(default=True)# type: ignore[reportArgumentType]
    is_flagged = models.BooleanField(default=False)  # type: ignore
    uploaded_by = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='uploaded_songs'
    )
    # New fields
    bpm = models.PositiveIntegerField(null=True, blank=True, help_text='Beats per minute')
    key = models.CharField(max_length=10, null=True, blank=True, help_text='Musical key (e.g., C#m, F, Bb)')
    waveform = models.JSONField(null=True, blank=True, help_text='Waveform data as JSON array')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.title} - {self.artist.name}"

    def get_content_type(self):
        """Get content type for this model"""
        return ContentType.objects.get_for_model(self)

    def save(self, *args, **kwargs):
        # Automatically set file_size from the audio_file
        if self.audio_file and hasattr(self.audio_file, 'size'):
            self.file_size = self.audio_file.size
        super().save(*args, **kwargs)

    class Meta:
        ordering = ['-created_at']


class Playlist(models.Model):
    """Playlist model"""
    VISIBILITY_CHOICES = [
        ('public', 'Public'),
        ('private', 'Private'),
        ('unlisted', 'Unlisted'),
    ]

    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    owner = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='playlists'
    )
    songs = models.ManyToManyField(
        Song,
        through='PlaylistSong',
        related_name='playlists'
    )
    cover_image = models.ImageField(
        upload_to=album_cover_upload_path,
        blank=True,
        null=True
    )
    visibility = models.CharField(
        max_length=10,
        choices=VISIBILITY_CHOICES,
        default='public'
    )
    total_tracks = models.PositiveIntegerField(default=0)  # type: ignore[reportArgumentType]
    duration = models.PositiveIntegerField(default=0)  # type: ignore[reportArgumentType]  # in seconds
    followers_count = models.PositiveIntegerField(default=0)  # type: ignore[reportArgumentType]
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.title} by {self.owner.username}"  # type: ignore[reportAttributeAccessIssue]

    def get_content_type(self):
        """Get content type for this model"""
        return ContentType.objects.get_for_model(self)

    def update_track_count(self):
        """Update the total_tracks count based on actual songs in playlist"""
        self.total_tracks = self.playlist_songs.count()  # type: ignore[reportAttributeAccessIssue]
        self.save(update_fields=['total_tracks'])

    def update_duration(self):
        """Update the total duration based on songs in playlist"""
        total_duration = sum(song.duration for song in self.songs.all())  # type: ignore[reportAttributeAccessIssue]
        self.duration = total_duration
        self.save(update_fields=['duration'])

    class Meta:
        ordering = ['-created_at']


class PlaylistSong(models.Model):
    """Through model for Playlist-Song relationship with order"""
    playlist = models.ForeignKey(
        Playlist,
        on_delete=models.CASCADE,
        related_name='playlist_songs'
    )
    song = models.ForeignKey(
        Song,
        on_delete=models.CASCADE,
        related_name='playlist_songs'
    )
    position = models.PositiveIntegerField()
    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['position']
        unique_together = ['playlist', 'position']


class VoiceProfile(models.Model):
    """Voice profile for voice control features"""
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='voice_profile'
    )
    voice_sample = models.FileField(
        upload_to=voice_profile_upload_path,  # type: ignore[reportArgumentType]
        validators=[FileExtensionValidator(allowed_extensions=['wav', 'mp3', 'm4a'])]
    )
    is_active = models.BooleanField(default=True)  # type: ignore[reportArgumentType]
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Voice Profile - {self.user.username}"  # type: ignore[reportAttributeAccessIssue]


class UserInteraction(models.Model):
    """Model to track user interactions (likes, follows, etc.)"""
    INTERACTION_TYPES = [
        ('like', 'Like'),
        ('follow', 'Follow'),
        ('play', 'Play'),
        ('share', 'Share'),
    ]

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='interactions'
    )
    interaction_type = models.CharField(max_length=10, choices=INTERACTION_TYPES)
    content_type = models.ForeignKey(
        'contenttypes.ContentType',
        on_delete=models.CASCADE
    )
    object_id = models.PositiveIntegerField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['user', 'interaction_type', 'content_type', 'object_id']
        ordering = ['-created_at']


class UserFollow(models.Model):
    """Model to track user follows"""
    follower = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='following'
    )
    following = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='followers'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['follower', 'following']
        ordering = ['-created_at']


class SongRating(models.Model):
    """Model for song ratings"""
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='song_ratings'
    )
    song = models.ForeignKey(
        Song,
        on_delete=models.CASCADE,
        related_name='ratings'
    )
    rating = models.PositiveIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    review = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ['user', 'song']
        ordering = ['-created_at']


# Signal handlers to update playlist counts and duration
@receiver([post_save, post_delete], sender=PlaylistSong)
def update_playlist_stats(sender, instance, **kwargs):  # type: ignore[reportUnusedArgument]
    """Update playlist total_tracks and duration when songs are added/removed"""
    playlist = instance.playlist
    playlist.update_track_count()
    playlist.update_duration()


# Signal handlers to update album counts and duration
@receiver([post_save, post_delete], sender=Song)
def update_album_stats(sender, instance, **kwargs):
    """Update album total_tracks and duration when songs are added/removed"""
    if instance.album_id:
        from music.models import Album
        try:
            album = Album.objects.get(id=instance.album_id)
            album.update_track_count()
            album.update_duration()
        except Album.DoesNotExist:
            # The album was deleted, so nothing to update
            pass


# Signal to auto-create Artist profile when a user is marked as artist
from django.db.models.signals import post_save
from django.dispatch import receiver

@receiver(post_save, sender=User)
def create_artist_profile(sender, instance, created, **kwargs):
    if instance.is_artist:
        Artist.objects.get_or_create(user=instance, defaults={
            'name': instance.artist_name or instance.username,
            'bio': instance.bio,
            'profile_picture': instance.profile_picture,
            'verified': False,
        })

# --- Signal handlers to update Artist followers_count ---
@receiver([post_save, post_delete], sender=UserFollow)
def update_artist_followers_count(sender, instance, **kwargs):
    # If the followed user is an artist, update their artist.followers_count
    followed_user = instance.following
    if hasattr(followed_user, 'artist') and followed_user.artist:
        artist = followed_user.artist
        artist.followers_count = UserFollow.objects.filter(following=followed_user).count()
        artist.save(update_fields=['followers_count'])


class LibrarySong(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='library_songs')
    song = models.ForeignKey('Song', on_delete=models.CASCADE, related_name='in_libraries')
    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'song')
        ordering = ['-added_at']

class LibraryAlbum(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='library_albums')
    album = models.ForeignKey('Album', on_delete=models.CASCADE, related_name='in_libraries')
    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'album')
        ordering = ['-added_at']

class LibraryPlaylist(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='library_playlists')
    playlist = models.ForeignKey('Playlist', on_delete=models.CASCADE, related_name='in_libraries')
    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'playlist')
        ordering = ['-added_at']
