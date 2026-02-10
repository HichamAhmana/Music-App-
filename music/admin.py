from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.utils.html import format_html
from django.urls import reverse
from .models import (
    User, Genre, Artist, Album, Song, Playlist, PlaylistSong,
    VoiceProfile, UserInteraction, UserFollow, SongRating
)


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = ('email', 'username', 'first_name', 'last_name', 'is_artist', 'is_active', 'date_joined')
    list_filter = ('is_artist', 'is_active', 'is_staff', 'date_joined')
    search_fields = ('email', 'username', 'first_name', 'last_name', 'artist_name')
    ordering = ('-date_joined',)
    
    fieldsets = (UserAdmin.fieldsets or ()) + (
        ('Music Profile', {
            'fields': ('bio', 'profile_picture', 'date_of_birth', 'is_artist', 'artist_name', 'followers_count', 'following_count')
        }),
    )
    
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('username', 'email', 'password1', 'password2'),
        }),
        ('Music Profile', {
            'fields': ('bio', 'profile_picture', 'date_of_birth', 'is_artist', 'artist_name'),
        }),
    )


@admin.register(Genre)
class GenreAdmin(admin.ModelAdmin):
    list_display = ('name', 'description', 'created_at')
    search_fields = ('name', 'description')
    ordering = ('name',)


@admin.register(Artist)
class ArtistAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'user_link', 'verified')
    list_display_links = ('name',)
    search_fields = ('name', 'user__email')
    fields = ('user', 'name', 'bio', 'profile_picture', 'verified', 'followers_count')
    readonly_fields = ('followers_count', 'created_at', 'updated_at')
    ordering = ('name',)

    def user_link(self, obj):
        if obj.user:
            url = reverse('admin:music_user_change', args=[obj.user.id])
            return format_html('<a href="{}">{}</a>', url, obj.user.email)
        return "-"
    user_link.short_description = 'User'


@admin.register(Album)
class AlbumAdmin(admin.ModelAdmin):
    list_display = ('title', 'artist', 'release_date', 'genre', 'total_tracks', 'duration_formatted')
    list_filter = ('release_date', 'genre', 'artist')
    search_fields = ('title', 'artist__name', 'description')
    ordering = ('-release_date',)
    readonly_fields = ('total_tracks', 'duration')
    
    def duration_formatted(self, obj):
        if obj.duration:
            minutes = obj.duration // 60
            seconds = obj.duration % 60
            return f"{minutes}:{seconds:02d}"
        return "0:00"
    duration_formatted.short_description = 'Duration'


@admin.register(Song)
class SongAdmin(admin.ModelAdmin):
    list_display = ('title', 'artist', 'is_flagged', 'is_public', 'created_at')
    list_filter = ('is_flagged', 'is_public', 'created_at')
    search_fields = ('title', 'artist__name')
    ordering = ('-created_at',)
    readonly_fields = ('play_count', 'likes_count', 'file_size')
    
    def duration_formatted(self, obj):
        if obj.duration:
            minutes = obj.duration // 60
            seconds = obj.duration % 60
            return f"{minutes}:{seconds:02d}"
        return "0:00"
    duration_formatted.short_description = 'Duration'

    def formfield_for_foreignkey(self, db_field, request, **kwargs):
        if db_field.name == "artist":
            kwargs["queryset"] = Artist.objects.filter(verified=True).exclude(profile_picture__isnull=True).exclude(profile_picture__exact="")  # type: ignore[attr-defined]
        return super().formfield_for_foreignkey(db_field, request, **kwargs)


class PlaylistSongInline(admin.TabularInline):
    model = PlaylistSong
    extra = 1
    ordering = ('position',)


@admin.register(Playlist)
class PlaylistAdmin(admin.ModelAdmin):
    list_display = ('title', 'owner', 'visibility', 'total_tracks', 'duration_formatted', 'followers_count', 'created_at')
    list_filter = ('visibility', 'created_at')
    search_fields = ('title', 'description', 'owner__username')
    ordering = ('-created_at',)
    readonly_fields = ('total_tracks', 'duration', 'followers_count')
    inlines = [PlaylistSongInline]
    
    def duration_formatted(self, obj):
        if obj.duration:
            minutes = obj.duration // 60
            seconds = obj.duration % 60
            return f"{minutes}:{seconds:02d}"
        return "0:00"
    duration_formatted.short_description = 'Duration'


@admin.register(PlaylistSong)
class PlaylistSongAdmin(admin.ModelAdmin):
    list_display = ('playlist', 'song', 'position', 'added_at')
    list_filter = ('added_at',)
    ordering = ('playlist', 'position')
    search_fields = ('playlist__title', 'song__title')


@admin.register(VoiceProfile)
class VoiceProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'is_active', 'created_at')
    list_filter = ('is_active', 'created_at')
    search_fields = ('user__username', 'user__email')
    ordering = ('-created_at',)


@admin.register(UserInteraction)
class UserInteractionAdmin(admin.ModelAdmin):
    list_display = ('user', 'interaction_type', 'content_type', 'object_id', 'created_at')
    list_filter = ('interaction_type', 'content_type', 'created_at')
    search_fields = ('user__username', 'user__email')
    ordering = ('-created_at',)


@admin.register(UserFollow)
class UserFollowAdmin(admin.ModelAdmin):
    list_display = ('follower', 'following', 'created_at')
    list_filter = ('created_at',)
    search_fields = ('follower__username', 'following__username')
    ordering = ('-created_at',)


@admin.register(SongRating)
class SongRatingAdmin(admin.ModelAdmin):
    list_display = ('user', 'song', 'rating', 'created_at')
    list_filter = ('rating', 'created_at')
    search_fields = ('user__username', 'song__title', 'review')
    ordering = ('-created_at',)
