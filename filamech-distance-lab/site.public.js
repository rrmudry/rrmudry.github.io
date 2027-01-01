(function () {
  const params = new URLSearchParams(location.search);
  window.DDAuth = {
    isPublic: true,
    ready: Promise.resolve({
      key: 'ph-filamech-distance-lab-1',
      cloud: null,
      profile: {
        guest: true,
        public: true,
        preview: params.has('preview'),
        name: ''
      }
    }),
    queue: () => {}
  };
})();
