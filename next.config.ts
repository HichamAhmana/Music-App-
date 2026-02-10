export default {
  async redirects() {
    return [
      {
        source: '/UserPage',
        destination: '/ArtistPage',
        permanent: true,
      },
    ];
  },
}; 