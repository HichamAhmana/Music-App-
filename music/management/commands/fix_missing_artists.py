from django.core.management.base import BaseCommand
from music.models import User, Artist

class Command(BaseCommand):
    help = 'Create missing Artist profiles for users with is_artist=True and set user.artist_id.'

    def handle(self, *args, **options):
        count_created = 0
        count_updated = 0
        for user in User.objects.filter(is_artist=True):
            artist, created = Artist.objects.get_or_create(
                user=user,
                defaults={
                    'name': user.artist_name or user.username,
                    'bio': user.bio,
                    'profile_picture': user.profile_picture,
                    'verified': False,
                }
            )
            if created:
                count_created += 1
                self.stdout.write(self.style.SUCCESS(f'Created Artist for user {user.id} ({user.username})'))
            # Ensure user.artist_id is set
            if hasattr(user, 'artist_id') and user.artist_id != artist.id:
                user.artist_id = artist.id
                user.save(update_fields=['artist_id'])
                count_updated += 1
                self.stdout.write(self.style.SUCCESS(f'Updated user {user.id} ({user.username}) artist_id to {artist.id}'))
        if count_created == 0:
            self.stdout.write(self.style.WARNING('No missing Artist profiles found.'))
        else:
            self.stdout.write(self.style.SUCCESS(f'Created {count_created} missing Artist profiles.'))
        if count_updated == 0:
            self.stdout.write(self.style.WARNING('No user.artist_id fields needed updating.'))
        else:
            self.stdout.write(self.style.SUCCESS(f'Updated {count_updated} user.artist_id fields.')) 