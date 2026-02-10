# Music App API

A comprehensive REST API for a music streaming application built with Django and Django REST Framework.

## Features

- **User Management**: Registration, authentication, profiles, and artist accounts
- **Music Management**: Song upload, album creation, artist profiles
- **Playlist System**: Create, manage, and share playlists
- **Social Features**: Follow users/artists, like songs, rate music
- **Search & Discovery**: Advanced search, trending content, genre browsing
- **Voice Integration**: Voice profile management for voice control features
- **File Management**: Audio file upload with validation and streaming quality options

## Tech Stack

- **Backend**: Django 5.2.4
- **API**: Django REST Framework 3.15.2
- **Database**: SQLite (development), PostgreSQL (production ready)
- **File Storage**: Local storage (development), AWS S3 ready
- **Authentication**: Session-based (JWT ready for future)
- **CORS**: django-cors-headers for frontend integration

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd MusicApp
   ```

2. **Create and activate virtual environment**
   ```bash
   python -m venv venv
   # Windows
   .\venv\Scripts\activate
   # macOS/Linux
   source venv/bin/activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Run migrations**
   ```bash
   python manage.py migrate
   ```

5. **Create superuser (optional)**
   ```bash
   python manage.py createsuperuser
   ```

6. **Run the development server**
   ```bash
   python manage.py runserver
   ```

## API Endpoints

### Base URL
- **Development**: `http://localhost:8000/`
- **API Root**: `http://localhost:8000/api/`

### Core Endpoints

#### Users
- `GET /api/users/` - List all users
- `POST /api/users/` - Create new user
- `GET /api/users/{id}/` - Get user details
- `PUT /api/users/{id}/` - Update user
- `DELETE /api/users/{id}/` - Delete user
- `GET /api/users/{id}/stats/` - Get user statistics
- `GET /api/users/{id}/playlists/` - Get user's playlists
- `GET /api/users/{id}/uploaded_songs/` - Get user's uploaded songs
- `POST /api/users/{id}/follow/` - Follow user
- `DELETE /api/users/{id}/unfollow/` - Unfollow user

#### Songs
- `GET /api/songs/` - List all public songs
- `POST /api/songs/` - Upload new song (authenticated)
- `GET /api/songs/{id}/` - Get song details
- `PUT /api/songs/{id}/` - Update song (owner only)
- `DELETE /api/songs/{id}/` - Delete song (owner only)
- `POST /api/songs/{id}/like/` - Like song
- `DELETE /api/songs/{id}/unlike/` - Unlike song
- `POST /api/songs/{id}/play/` - Record song play
- `GET /api/songs/trending/` - Get trending songs
- `GET /api/songs/popular/` - Get popular songs

#### Albums
- `GET /api/albums/` - List all albums
- `POST /api/albums/` - Create new album
- `GET /api/albums/{id}/` - Get album details with songs
- `PUT /api/albums/{id}/` - Update album
- `DELETE /api/albums/{id}/` - Delete album
- `GET /api/albums/{id}/songs/` - Get album's songs

#### Artists
- `GET /api/artists/` - List all artists
- `POST /api/artists/` - Create new artist
- `GET /api/artists/{id}/` - Get artist details with albums/songs
- `PUT /api/artists/{id}/` - Update artist
- `DELETE /api/artists/{id}/` - Delete artist
- `GET /api/artists/{id}/songs/` - Get artist's songs
- `GET /api/artists/{id}/albums/` - Get artist's albums
- `POST /api/artists/{id}/follow/` - Follow artist

#### Playlists
- `GET /api/playlists/` - List public playlists
- `POST /api/playlists/` - Create new playlist (authenticated)
- `GET /api/playlists/{id}/` - Get playlist details
- `PUT /api/playlists/{id}/` - Update playlist (owner only)
- `DELETE /api/playlists/{id}/` - Delete playlist (owner only)
- `POST /api/playlists/{id}/add_song/` - Add song to playlist
- `DELETE /api/playlists/{id}/remove_song/` - Remove song from playlist
- `POST /api/playlists/{id}/follow/` - Follow playlist

#### Genres
- `GET /api/genres/` - List all genres
- `POST /api/genres/` - Create new genre
- `GET /api/genres/{id}/` - Get genre details
- `PUT /api/genres/{id}/` - Update genre
- `DELETE /api/genres/{id}/` - Delete genre
- `GET /api/genres/{id}/songs/` - Get songs in genre
- `GET /api/genres/{id}/albums/` - Get albums in genre

#### Voice Profiles
- `GET /api/voice-profiles/` - Get user's voice profile
- `POST /api/voice-profiles/` - Create voice profile (authenticated)
- `PUT /api/voice-profiles/{id}/` - Update voice profile
- `DELETE /api/voice-profiles/{id}/` - Delete voice profile

#### Ratings
- `GET /api/ratings/` - Get user's ratings
- `POST /api/ratings/` - Rate a song (authenticated)
- `PUT /api/ratings/{id}/` - Update rating
- `DELETE /api/ratings/{id}/` - Delete rating
- `GET /api/ratings/song_ratings/` - Get ratings for specific song

### Utility Endpoints
- `GET /` - API home with endpoint information
- `GET /stats/` - Basic API statistics
- `GET /admin/` - Django admin interface

## Authentication

Currently using session-based authentication. JWT authentication can be easily added for mobile/frontend integration.

### Required Headers
```http
Content-Type: application/json
Authorization: Session <session_id>  # For authenticated endpoints
```

## File Upload

### Supported Audio Formats
- MP3, WAV, FLAC, M4A, AAC, OGG

### Supported Image Formats
- JPG, JPEG, PNG, GIF, WebP

### File Size Limits
- Audio files: 100MB max
- Image files: 10MB max

### Upload Endpoints
- Songs: `POST /api/songs/` with `audio_file` field
- Album covers: `POST /api/albums/` with `cover_image` field
- Profile pictures: `POST /api/users/` with `profile_picture` field
- Voice samples: `POST /api/voice-profiles/` with `voice_sample` field

## Search and Filtering

All list endpoints support:
- **Search**: Use `?search=<query>` parameter
- **Filtering**: Use `?field=value` parameters
- **Ordering**: Use `?ordering=<field>` parameter
- **Pagination**: Automatic with 20 items per page

### Example Queries
```bash
# Search songs by title or artist
GET /api/songs/?search=rock

# Filter songs by genre
GET /api/songs/?genre=1

# Order by play count
GET /api/songs/?ordering=-play_count

# Combine filters
GET /api/songs/?genre=1&streaming_quality=high&ordering=-likes_count
```

## Models

### User
- Custom user model with email as username
- Artist profile support
- Follower/following system
- Profile pictures and bio

### Song
- Audio file upload with validation
- Multiple streaming quality options
- Play count and likes tracking
- Lyrics support
- Genre and album association

### Album
- Cover image support
- Artist association
- Track listing
- Release date tracking

### Playlist
- Public/private/unlisted visibility
- Song ordering with positions
- Duration and track count tracking
- Follower system

### Artist
- Separate from user accounts
- Verification system
- Bio and profile pictures
- Follower tracking

### Genre
- Simple categorization
- Description support

### VoiceProfile
- Voice sample upload
- User association
- Active/inactive status

### UserInteraction
- Generic interaction tracking
- Supports likes, follows, plays, shares
- Content type association

### SongRating
- 1-5 star rating system
- Review text support
- User-song association

## Development

### Running Tests
```bash
python manage.py test
```

### Creating Migrations
```bash
python manage.py makemigrations
python manage.py migrate
```

### Admin Interface
Access the Django admin at `http://localhost:8000/admin/` to manage data.

### API Documentation
The API includes browsable documentation at each endpoint when accessed through a web browser.

## Production Deployment

### Environment Variables
Create a `.env` file for production settings:
```env
DEBUG=False
SECRET_KEY=your-secret-key
DATABASE_URL=postgresql://user:pass@localhost/dbname
ALLOWED_HOSTS=yourdomain.com
```

### Database
Switch to PostgreSQL for production:
```python
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': 'your_db_name',
        'USER': 'your_db_user',
        'PASSWORD': 'your_db_password',
        'HOST': 'localhost',
        'PORT': '5432',
    }
}
```

### File Storage
Configure AWS S3 or similar for production file storage.

### Security
- Set `DEBUG=False`
- Use strong `SECRET_KEY`
- Configure `ALLOWED_HOSTS`
- Enable HTTPS
- Set up proper CORS settings

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

This project is licensed under the MIT License. 