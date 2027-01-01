(function () {
  const params = new URLSearchParams(location.search);
  window.TSAuth = {
    isPublic: true,
    ready: Promise.resolve({
      key: 'ph-truck-stop-lab-1',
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
