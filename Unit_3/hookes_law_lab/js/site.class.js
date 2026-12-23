// Rubber Band Stretch Lab — what only the class site has. Sign-in, saving and grading are in auth.js.
window.Site = {
  id: 'class',
  graded: true,      // scores, the certificate and "your grade" wording
  anyPart: false,    // each part opens when the one before it is finished
  readTime: true,    // after a miss, the explanation stays up for a few seconds before the next try
  virtual: false     // students measure real rubber bands at their table
};
